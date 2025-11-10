const { userApiResponses } = require('../../constant/userApiResponses');
const instEventGuestServices = require('../../services/api/instEventGuestServices');
const instEventServices = require('../../services/orgMaster/instEventServices');

const instEventGuestController = {

    addEventGuest: async (req, res, next) => {
        try {
            const event = await instEventGuestServices.addEventGuest(req, res, next, true);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEventGuest.EVENT_GUEST_ADDED_SUCCESS, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getEventGuestByQrCode: async (req, res) => {
        try {
            const event = await instEventGuestServices.getEventGuestByQrCode(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEventGuest.FETCH_EVENT_GUEST, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    scanMultipleEvents: async (req, res) => {
        try {
            const event = await instEventGuestServices.scanMultipleEvents(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEventGuest.SCANNED_EVENTS, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getEventGuests: async (req, res) => {
        try {
            const event = await instEventServices.getEventGuests(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEventGuest.FETCH_EVENT_GUEST, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    registeredEvent: async (req, res, next) => {
        try {
            const event = await instEventGuestServices.registeredEvent(req, res, next, true);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEvent.FETCH_EVENT_LIST, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = instEventGuestController;
