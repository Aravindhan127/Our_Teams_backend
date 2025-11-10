const _ = require('lodash');
const pushNotificationQueue = require('./pushNotificationQueue');
import {
    InstUserDeviceToken
} from '../models';

export const sendPushNotifications = async (userId, title = '', description = '', data = {}, db = null) => {
    if (!userId || !db) {
        return;
    }
    let userdeviceTokens = await db.InstUserDeviceToken.findAll({
        where: {
            personId: userId
        }
    });
    if (userdeviceTokens.length) {
        let deviceTokens = userdeviceTokens.map(user => user.deviceToken);
        try {
            await pushNotificationQueue.add({
                tokens: deviceTokens,
                title,
                description,
                data,
            });
            return;
        } catch (error) {
            console.error('Error sending messages:', error);
            return res.status(500).json({ error: 'Failed to send push notifications' });
        }
    }
};

