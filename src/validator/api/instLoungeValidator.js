const Joi = require('joi');

const instLoungeValidator = {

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

    followUnfollowLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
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
        }),
    },

    getPublishedLoungeListValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    },

    getPendingLoungeListValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    },

    addVoteOrRemoveVoteValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
            pollOptionId: Joi.number().required(),
        }),
    },

    getVoterDataValidator: {
        query: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    closeLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    deleteLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    getLoungeListValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
            loungeId: Joi.number().optional(),
            longueType: Joi.string().valid('all', 'post', 'poll', 'following', 'followed', 'favourite').optional(),
            status: Joi.string().optional(),
            userType: Joi.string().valid('all', 'student', 'faculty', 'alum').optional(),
            deptId: Joi.number().optional(),
            filterDate: Joi.string().optional(),
            sortBy: Joi.string().valid('loungeId', 'noOfComments', 'status', 'createdAt', 'batch', 'userType').optional(),
            sortOrder: Joi.string().valid('ASC', 'DESC').optional(),
        }),
    },

    addCommentToLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
            comment: Joi.string().required(),
        }),
    },

    getLoungeCommentsValidator: {
        query: Joi.object({
            loungeId: Joi.number().required(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    },

    addToFavouriteLoungeValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    removeFromFavouriteLongueValidator: {
        body: Joi.object({
            loungeId: Joi.number().required(),
        }),
    },

    getFavouriteLoungeValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    },
}

module.exports = instLoungeValidator;
