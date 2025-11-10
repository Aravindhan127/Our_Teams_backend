const Joi = require('joi');

const instLoungeValidator = {

    getLoungeListValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            status: Joi.string().valid('pending', 'closed', 'approved', 'rejected', 'all', 'uploadedByAdmin').optional(),
            search: Joi.string().optional(),
            loungeId: Joi.number().optional(),
        }),
    },
    approveRejectLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
            status: Joi.string().valid('approved', 'rejected').required(),
            rejectReason: Joi.string().optional()
        }),
    },

    deleteLoungeValidator: {
        query: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    deleteMultipleLoungeValidator: {
        body: Joi.object({
            loungeIds: Joi.array().required(),
        }),
    },

    closeLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    multipleCloseLoungeValidator: {
        body: Joi.object({
            loungeIds: Joi.array().required(),
            status: Joi.string().valid('closed', 'undo').required()
        }),
    },

    getVoterDataValidator: {
        query: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    createLoungeValidator: {
        body: Joi.object({
            title: Joi.string().optional(),
            description: Joi.string().optional(),
            pollQuestion: Joi.string().optional(),
            longueType: Joi.string().valid('post', 'poll').default('post'),
            pollOptions: Joi.array().optional(),
            isPollAllowMultipleAns: Joi.boolean().optional(),
        }),
    },

    updateLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
            title: Joi.string().optional(),
            description: Joi.string().optional(),
            pollQuestion: Joi.string().optional(),
            mediaArray: Joi.array().optional(),
            pollOptions: Joi.array().optional(),
            isPollAllowMultipleAns: Joi.boolean().optional(),
            isMediaDelete: Joi.boolean().default(false),
        }),
    },

}

module.exports = instLoungeValidator;
