
const Joi = require('joi');

const chatValidator = {
    sendMsgValidator: {
        body: Joi.object({
            receiverId: Joi.number().required(),
            message: Joi.string().optional(),
            msgType: Joi.string().valid('text', 'video', 'audio', 'image').required(),
            media: Joi.object().when(Joi.ref('msgType'), {
                is: Joi.string().valid('video', 'audio', 'image'),
                otherwise: Joi.forbidden(),
            }),
        })
    },

    getMsgListValidator: {
        query: Joi.object({
            receiverId: Joi.number().required(),
            page: Joi.number().required(),
            limit: Joi.number().optional(),
        })
    }

}

module.exports = chatValidator;