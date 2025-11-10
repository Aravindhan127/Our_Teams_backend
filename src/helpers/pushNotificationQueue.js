const Queue = require('bull');
const admin = require('firebase-admin');
const { FIREBASE_CONFIG } = require('../config/firebaseconfig');
const _ = require('lodash');

const pushNotificationQueue = new Queue('pushNotificationQueue');

// if (!admin.apps.length) {
//     admin.initializeApp({
//         credential: admin.credential.cert(FIREBASE_CONFIG),
//     });
// }

pushNotificationQueue.process(async (job) => {
    try {
        const { tokens, title, description, data } = job.data;

        if (!Array.isArray(tokens) || tokens.length === 0 || !title || !description) {
            return false;
        }

        const payload = {
            notification: {
                title,
                body: description,
            },
            data: _.mapValues(data || {}, JSON.stringify),
        };
        if (!admin.apps.length) {
            admin.initializeApp({
                credential: admin.credential.cert(FIREBASE_CONFIG),
            });
        }

        const results = await Promise.all(tokens.map(async (token) => {
            return admin.messaging().send({
                token,
                ...payload
            });
        }));
        console.log(`${results.length} messages sent successfully`);
        return results;
    } catch (error) {
        console.error("Failed to send push notification:", error);
        throw error; // Allows retry
    }
});

module.exports = pushNotificationQueue;
