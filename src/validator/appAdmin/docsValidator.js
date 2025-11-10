const Joi = require('joi');

const docsValidator = {
    getDocsDataValidator: {
        query: Joi.object({
            docsType: Joi.string().valid('privacy', 'terms').required(),
        }),
    },

    updateDocsDataValidator: {
        body: Joi.object({
            docsType: Joi.string().valid('privacy', 'terms').required(),
            description: Joi.string().required(),
        }),
    },

}

module.exports = docsValidator;