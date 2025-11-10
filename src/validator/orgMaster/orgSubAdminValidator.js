const Joi = require('joi');

const orgSubAdminValidator = {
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
            orgAdminId: Joi.number().required()
        }),
    },

    activeDeactiveSubAdminValidationSchema: {
        query: Joi.object({
            orgAdminId: Joi.number().required()
        }),
    }
}

module.exports = orgSubAdminValidator;