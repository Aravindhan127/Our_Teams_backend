const Joi = require('joi');

const commonDataValidator = {
    getCommonDataValidator: {
        query: Joi.object({
            listType: Joi.string().valid(
                'city',
                'state',
                'country',
                'job',
                'company',
                'degree',
                'department',
                'college'
            ).required(),

            search: Joi.string().optional(),
            state: Joi.string().optional(),
            country: Joi.string().optional()
        }),
    },

    gerOrgListValidator: {
        query: Joi.object({
            orgType: Joi.string().valid('college', 'organisation').optional(),
            search: Joi.string().optional(),
        }),
    },

    gerDeviceVersionValidator: {
        query: Joi.object({
            deviceType: Joi.string().valid('Android', 'iOS').required(),
        }),
    },

    updateDeviceVersionValidator: {
        body: Joi.object({
            deviceType: Joi.string().valid('Android', 'iOS').required(),
            buildNumber: Joi.number().integer().required(),
            version: Joi.string().required(),
        }),
    },

}

module.exports = commonDataValidator;