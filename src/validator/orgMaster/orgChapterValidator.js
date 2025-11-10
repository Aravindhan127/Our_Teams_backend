const Joi = require('joi');

const orgChapterValidator = {
    createOrgChapterValidator: {
        body: Joi.object({
            location: Joi.string().required(),
            yearEstablished: Joi.string().required(),
            chapterName: Joi.string().required(),
        }),
    },

    editOrgChapterValidator: {
        body: Joi.object({
            chapterId: Joi.number().required(),
            location: Joi.string().required(),
            yearEstablished: Joi.string().required(),
            chapterName: Joi.string().required(),
        }),
    },

    activeDeactiveOrgChapterValidator: {
        body: Joi.object({
            chapterId: Joi.number().required()
        })
    },

    deleteOrgChapterValidator: {
        query: Joi.object({
            chapterId: Joi.number().required()
        })
    }

}

module.exports = orgChapterValidator;