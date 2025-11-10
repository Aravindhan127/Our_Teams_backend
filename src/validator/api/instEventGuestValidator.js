const Joi = require('joi');

const instEventGuestValidator = {
    addEventGuestValidator: {
        body: Joi.object({
            guests: Joi.array().items(Joi.object({
                firstName: Joi.string().required(),
                lastName: Joi.string().required(),
                userEmail: Joi.string().email().optional(),
                phone: Joi.string().pattern(/^\d+$/).required(),
                phoneCountry: Joi.string().required(),
                companyName: Joi.string().optional(),
                jobTitle: Joi.string().optional(),
                ticketId: Joi.number().required(),
                personId: Joi.number().optional()
            })).required(),
            promoCode: Joi.string().optional(),
            eventId: Joi.number().integer().required(),
        }),
    },

    getEventGuestValidator: {
        query: Joi.object({
            qrCode: Joi.string().required(),
        }),
    },

    eventsScannedValidator: {
        body: Joi.object({
            eventGuestIds: Joi.array().items(Joi.number().integer()).required(),
            eventId: Joi.number().integer().required()
        }),
    },

    guestExistOrNotValidator: {
        query: Joi.object({
            eventId: Joi.number().required(),
            userEmail: Joi.string().required(),
            phone: Joi.string().optional(),
            phoneCountry: Joi.string().optional(),
            registerType: Joi.string().valid('email', 'phone').optional(),
        })
    },

    getEventTicketValidator: {
        query: Joi.object({
            eventId: Joi.number().required(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
        }),
    },

    getEventGuestsValidator: {
        query: Joi.object({
            eventId: Joi.number().required(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            listType: Joi.string().valid('all', 'scanned', 'notScanned').default('all'),
            search: Joi.string().optional(),
        }),
    },

    registeredEventValidator: {
        query: Joi.object({
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    }
}

module.exports = instEventGuestValidator;
