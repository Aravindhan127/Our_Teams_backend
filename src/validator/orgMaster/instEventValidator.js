const Joi = require('joi');
const moment = require('moment');

const instEventValidator = {

    addEventValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            description: Joi.string().optional().allow(''),
            startDate: Joi.date().min(moment().startOf('day').toDate()).required(),
            endDate: Joi.date().min(Joi.ref('startDate')).required(),
            isOneDayEvent: Joi.boolean().required(),
            address: Joi.string().optional().allow(''),
            city: Joi.string().optional().allow(''),
            state: Joi.string().optional().allow(''),
            country: Joi.string().optional().allow(''),
            latitude: Joi.string().optional().allow(''),
            longitude: Joi.string().optional().allow(''),
            promoCode: Joi.string().optional().allow(''),
            eventUrl: Joi.string().optional().allow(''),
            organiserEmail: Joi.string().optional().allow(''),
            organiserPhone: Joi.string().optional().allow(''),
            organiserPhoneCountryCd: Joi.string().optional().allow(''),
            tickets: Joi.array().items(Joi.object({
                price: Joi.number().required(),
                quantity: Joi.number().required(),
                categoryId: Joi.number().required(),
                description: Joi.string().optional().allow(''),
                isPaid: Joi.boolean().optional().default(false),
            })).required(),
            eventSchedules: Joi.array().items(Joi.object({
                startTime: Joi.string().required(),
                endTime: Joi.string().required(),
                eventDate: Joi.date().required(),
            })).required(),
            maxParticipants: Joi.number().integer().optional().allow(null),
            isCloseRegistration: Joi.boolean().optional().default(false),
            isStripeAllowed: Joi.boolean().optional().default(false),
            isRazorpayAllowed: Joi.boolean().optional().default(false),
            isPaypalAllowed: Joi.boolean().optional().default(false),
            isDiscountInPercentage: Joi.boolean().optional().default(false),
            isReusable: Joi.boolean().optional().default(false),
            isVirtualEvent: Joi.boolean().optional().default(false),
            zoomUrl: Joi.string().optional().allow(''),
            discountValue: Joi.number()
                .optional()
                .when('isDiscountInPercentage', {
                    is: true,
                    then: Joi.number().max(100),
                    otherwise: Joi.number().optional()
                }),
            organizeBy: Joi.string().optional().allow(''),
            expireDate: Joi.date().optional().allow(null),
        }),
    },


    editEventValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            description: Joi.string().optional().allow(''),
            isOneDayEvent: Joi.boolean().required(),
            startDate: Joi.date().min(moment().startOf('day').toDate()).required(),
            endDate: Joi.date().min(Joi.ref('startDate')).required(),
            address: Joi.string().optional().allow(''),
            city: Joi.string().optional().allow(''),
            state: Joi.string().optional().allow(''),
            country: Joi.string().optional().allow(''),
            latitude: Joi.string().optional().allow(''),
            longitude: Joi.string().optional().allow(''),
            eventUrl: Joi.string().optional().allow(''),
            isAgendaRemoved: Joi.boolean().default(false),
            isPrivacyPolicyDocRemoved: Joi.boolean().default(false),
            organiserEmail: Joi.string().optional().allow(''),
            organiserPhone: Joi.string().optional().allow(''),
            organiserPhoneCountryCd: Joi.string().optional().allow(''),
            tickets: Joi.array().items(Joi.object({
                ticketId: Joi.number().optional(),
                price: Joi.number().required(),
                quantity: Joi.number().required(),
                categoryId: Joi.number().required(),
                isPaid: Joi.boolean().optional().default(false),
                description: Joi.string().optional().allow(''),
            })).required(),
            isVirtualEvent: Joi.boolean().optional().default(false),
            zoomUrl: Joi.string().optional().allow(''),
            eventSchedules: Joi.array().items(Joi.object({
                startTime: Joi.string().required(),
                endTime: Joi.string().required(),
                eventDate: Joi.date().required(),
            })).required(),
            maxParticipants: Joi.number().integer().optional().allow(null),
            isCloseRegistration: Joi.boolean().optional().default(false),
            isStripeAllowed: Joi.boolean().optional().default(false),
            isRazorpayAllowed: Joi.boolean().optional().default(false),
            isPaypalAllowed: Joi.boolean().optional().default(false),
            isDiscountInPercentage: Joi.boolean().optional().default(false),
            isReusable: Joi.boolean().optional().default(false),
            discountValue: Joi.number()
                .optional()
                .when('isDiscountInPercentage', {
                    is: true,
                    then: Joi.number().max(100),
                    otherwise: Joi.number().optional()
                }),
            organizeBy: Joi.string().optional().allow(''),
            expireDate: Joi.date().optional().allow(null),
            eventId: Joi.number().required(),
        }),
    },

    getEventValidator: {
        query: Joi.object({
            eventId: Joi.number().optional(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
            status: Joi.string().required().valid('upcoming', 'past', 'current', 'all'),
            ticketType: Joi.string().optional().valid('free', 'paid', 'both'),
            filterDate: Joi.string().optional(),
        }),
    },


    addEventCategoryValidator: {
        body: Joi.object({
            name: Joi.string().required(),
        }),
    },

    editEventCategoryValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            categoryId: Joi.number().required(),
        }),
    },

    getEventCategoryValidator: {
        query: Joi.object({
            categoryId: Joi.number().optional(),
            page: Joi.number().optional(),
            limit: Joi.number().optional(),
            search: Joi.string().optional(),
        }),
    },

    deleteEventCategoryValidator: {
        query: Joi.object({
            categoryId: Joi.number().required()
        }),
    },
}

module.exports = instEventValidator;