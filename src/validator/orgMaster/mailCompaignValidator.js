const Joi = require('joi');

const mailCompaignValidator = {
    sendMailCompaignValidator: {
        body: Joi.object({
            userSeqIds: Joi.array().optional(),
            listType: Joi.string().valid('all', 'selected', 'student', 'faculty', 'alum').required(),
            subject: Joi.string().optional(),
            content: Joi.string().optional(),
            notificationType: Joi.string().valid('inApp', 'mailCampaign', 'pushNotification').optional(),
            degreeId: Joi.number().optional(),
            deptId: Joi.number().optional(),
            passoutYear: Joi.number().optional(),
        })
    },

    getCampaignsValidator: {
        query: Joi.object({
            search: Joi.string().optional(),
            campaignType: Joi.string().valid('inApp', 'mailCampaign', 'pushNotification').optional(),
            degreeId: Joi.number().optional(),
            deptId: Joi.number().optional(),
            passoutYear: Joi.number().optional(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            type: Joi.string().optional()
        })
    }
}

module.exports = mailCompaignValidator;