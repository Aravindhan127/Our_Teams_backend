const Joi = require('joi');

const degreeValidator = {
    createDegreeTitleValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            deptId: Joi.number().required(),
        }),
    },

    editDegreeTitleValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            deptId: Joi.number().required(),
            degreeId: Joi.number().required(),
        }),
    },

    deleteDegreeTitleValidator: {
        query: Joi.object({
            degreeId: Joi.number().required()
        }),
    }

}

module.exports = degreeValidator;