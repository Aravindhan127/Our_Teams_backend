
const Joi = require('joi');

const networkValidator = {
    sendNetworkReqValidator: {
        body: Joi.object({
            userSeqId: Joi.number().required(),
        })
    },

    getNetworkUserValidator: {
        body: Joi.object({
            page: Joi.number().required(),
            limit: Joi.number().required(),
            search: Joi.string().optional(),
            job: Joi.string().optional(),
            company: Joi.string().optional(),
            city: Joi.string().optional(),
            state: Joi.string().optional(),
            country: Joi.string().optional(),
            degreeId: Joi.string().optional(),
            deptId: Joi.string().optional(),
            passoutYear: Joi.string().optional(),
            invitationType: Joi.string().valid('send', 'received').optional(),
            sortBy: Joi.string().valid('firstName', 'newUser', 'passoutYear').optional(),
            sortOrder: Joi.string().valid('ASC', 'DESC').optional()
        })
    }

}

module.exports = networkValidator;