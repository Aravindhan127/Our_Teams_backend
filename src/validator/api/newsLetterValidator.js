const Joi = require('joi');

const newsLetterValidator = {

    getNewsLetterListValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
            newsLetterId: Joi.number().optional(),
            type: Joi.string().valid('pagination', 'getDetail').optional(),

        }),
    },

    addCommentToNewsLetterValidator: {
        body: Joi.object({
            newsLetterId: Joi.number().required(),
            comment: Joi.string().required(),
        }),
    },

    getNewsLetterCommentsValidator: {
        query: Joi.object({
            newsLetterId: Joi.number().required(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
        }),
    },

    addToFavouriteNewsLetterValidator: {
        body: Joi.object({
            newsLetterId: Joi.number().required(),
        }),
    },

    getFavouriteNewsLetterValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
        }),
    },

    saveNewsLetterValidator: {
        body: Joi.object({
            newsLetterId: Joi.number().required(),
        }),
    },

    getSavedNewsLetterValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
        }),
    },
}

module.exports = newsLetterValidator;
