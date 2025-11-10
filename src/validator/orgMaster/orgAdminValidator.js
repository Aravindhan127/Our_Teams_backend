const Joi = require('joi');

const orgAdminValidator = {
    adminLoginValidationSchema: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
            password: Joi.string().required(),
        }),
    },

    adminForgotPasswordValidator: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
        }),
    },

    adminVerifyResetPasswordValidator: {
        body: Joi.object({
            otp: Joi.number().required(),
        }),
    },

    adminResetPasswordValidator: {
        body: Joi.object({
            password: Joi.string().required(),
        }),
    },

    adminUpdatePasswordValidator: {
        body: Joi.object({
            oldPassword: Joi.string().required(),
            newPassword: Joi.string().required(),
        }),

    },

    editProfileDetailsValidator: {
        body: Joi.object({
            orgEmail: Joi.string().email().forbidden().messages({
                'any.unknown': 'orgEmail is not editable'
            }),
            orgName: Joi.string().max(255).required(),
            streetAddress: Joi.string().max(255).optional(),
            state: Joi.string().max(50).required(),
            city: Joi.string().max(50).required(),
            country: Joi.string().max(50).required(),
            postalCode: Joi.string().max(255).required(),
            websiteUrl: Joi.string().uri().max(255).required(),
            contactNumber: Joi.string().max(255).required(),
            adminFirstName: Joi.string().max(255).required(),
            adminLastName: Joi.string().max(255).required(),
            adminPhone: Joi.string().max(255).required(),
            totalAlumniCount: Joi.number().optional(),
            yearEstablished: Joi.number().integer().min(1000).max(new Date().getFullYear()).required(),
            linkedInUrl: Joi.string().max(255).optional().allow(null),
            twitterUrl: Joi.string().max(255).optional().allow(null),
            facebookUrl: Joi.string().max(255).optional().allow(null),
            instagramUrl: Joi.string().max(255).optional().allow(null),
            additionalComments: Joi.string().max(255).optional(),
            submittedBy: Joi.string().max(255).optional(),
            currentPlatform: Joi.string().max(255).optional().allow(null),
            preferredFeatures: Joi.string().max(255).optional(),
            integrationNeeds: Joi.string().max(255).optional(),
            isDataPrivacyAgreement: Joi.boolean().optional(),
            isActiveAlumniAssociations: Joi.boolean().optional(),
            isTermsAndConditions: Joi.boolean().optional(),
            collegePrograms: Joi.array().items(
                Joi.object({
                    programName: Joi.string().required(),
                    programCount: Joi.string().required()
                })
            ).optional(),
        }),
    },

}

module.exports = orgAdminValidator;