const Joi = require('joi');

const adminSubAdminValidator = {
    addSubAdminValidationSchema: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
            firstName: Joi.string().required(),
            lastName: Joi.string().required(),
            roleId: Joi.number().required()
        }),
    },

    editSubAdminValidationSchema: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
            password: Joi.string().optional(),
            firstName: Joi.string().required(),
            lastName: Joi.string().required(),
            roleId: Joi.number().required(),
            appAdminId: Joi.number().required()
        }),
    },

    activeDeactiveSubAdminValidationSchema: {
        query: Joi.object({
            appAdminId: Joi.number().required()
        }),
    }
}

module.exports = adminSubAdminValidator;