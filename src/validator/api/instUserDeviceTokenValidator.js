const Joi = require('joi');

const instUserDeviceTokenValidator = {

    addOrDeleteTokenValidator: {
        body: Joi.object({
            deviceToken: Joi.string().required(),
            type: Joi.string().valid('add', 'delete').default('add'),
        }),
    },

    notificationSettingValidator: {
        body: Joi.object({
            isMsgNotificationAllowed: Joi.boolean().optional(),
            isEventNotificationAllowed: Joi.boolean().optional(),
            isNewsNotificationAllowed: Joi.boolean().optional(),
            isPostNotificationAllowed: Joi.boolean().optional(),
            isNetworkNotificationAllowed: Joi.boolean().optional(),
            isMailPrivate: Joi.boolean().optional(),
            isMobilePrivate: Joi.boolean().optional(),
        }),
    }

}

module.exports = instUserDeviceTokenValidator;