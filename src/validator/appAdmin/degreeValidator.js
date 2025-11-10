const Joi = require('joi');

const degreeValidator = {
    createDegreeTitleValidator: {
        body: Joi.object({
            name: Joi.string().required(),
        }),
    },

    editDegreeTitleValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            degreeId: Joi.number().required(),
        }),
    },

}

module.exports = degreeValidator;