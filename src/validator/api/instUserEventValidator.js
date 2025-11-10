const Joi = require('joi');

const instUserEventValidator = {

    getEventValidator: {
        query: Joi.object({
            eventId: Joi.number().optional(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            status: Joi.string().required().valid('upcoming', 'past', 'current', 'all'),
            search: Joi.string().optional(),
        }),
    },

    getEventByIdValidator: {
        query: Joi.object({
            eventId: Joi.number().required(),
        }),
    },
}

module.exports = instUserEventValidator;