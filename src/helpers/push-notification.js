const _ = require('lodash');
const pushNotificationQueue = require('./pushNotificationQueue');

const pushNotifications = async (tokens = [], title = '', description = '', data = {}) => {
    if (!Array.isArray(tokens) || tokens.length === 0) {
        return;
    }
    try {
        await pushNotificationQueue.add({
            tokens,
            title,
            description,
            data,
        });
        return;
    } catch (error) {
        console.error('Error sending messages:', error);
        return res.status(500).json({ error: 'Failed to send push notifications' });
    }
};


module.exports = { pushNotifications };