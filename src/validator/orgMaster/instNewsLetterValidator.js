const Joi = require('joi');

const instNewsLetterValidator = {
    createInstNewsLetterValidator: {
        body: Joi.object({
            title: Joi.string().required(),
            content: Joi.string().required(),
            category: Joi.string().required(),
            author: Joi.string().required(),
        }),
    },

    editInstNewsLetterValidator: {
        body: Joi.object({
            title: Joi.string().required(),
            content: Joi.string().required(),
            category: Joi.string().required(),
            author: Joi.string().required(),
            newsLetterId: Joi.number().required(),
        }),
    },

    getInstNewsLetterValidator: {
        query: Joi.object({
            newsLetterId: Joi.number().optional(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    },

    deleteInstNewsLetterValidator: {
        query: Joi.object({
            newsLetterId: Joi.number().required()
        }),
    },
}

module.exports = instNewsLetterValidator;