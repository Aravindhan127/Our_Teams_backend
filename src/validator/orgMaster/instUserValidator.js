const Joi = require('joi');

const collegeUserValidator = {
    instUserRequestApproveValidator: {
        body: Joi.object({
            userSeqId: Joi.number().integer().required(),
        }),
    },

    instUserRequestRejectValidator: {
        body: Joi.object({
            userSeqId: Joi.number().required(),
            rejectReason: Joi.string().optional()
        })
    },

    deleteUserValidator: {
        query: Joi.object({
            personId: Joi.number().required(),
        })
    },

    instGetUsersValidator: {
        query: Joi.object({
            page: Joi.number().integer().optional(),
            limit: Joi.number().integer().optional(),
            userType: Joi.string().valid('student', 'faculty', 'alum').optional().allow(null),
            status: Joi.string().valid('accpeted', 'pending', 'rejected').optional().allow(null),
            search: Joi.string().optional().allow(null),
            orgId: Joi.number().integer().optional(),
        }),
    }

}

module.exports = collegeUserValidator;