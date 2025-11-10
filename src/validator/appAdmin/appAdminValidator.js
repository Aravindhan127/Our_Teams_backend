
const Joi = require('joi');

const appAdminValidator = {
    adminLoginValidationSchema: {
        body: Joi.object({
            email: Joi.string().email().required(),
            password: Joi.string().required(),
            loginType: Joi.string().valid('admin', 'college', 'organisation').default('admin'),
        }),
    },

    adminForgotPasswordValidator: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
            userType: Joi.string().valid('admin', 'college', 'organisation').default('admin'),
        }),
    },

    adminVerifyResetPasswordValidator: {
        body: Joi.object({
            otp: Joi.number().required(),
            userType: Joi.string().valid('admin', 'college', 'organisation').default('admin'),
        }),
    },

    adminResetPasswordValidator: {
        body: Joi.object({
            password: Joi.string().required(),
            userType: Joi.string().valid('admin', 'college', 'organisation').default('admin'),
        }),
    },
}

module.exports = appAdminValidator;