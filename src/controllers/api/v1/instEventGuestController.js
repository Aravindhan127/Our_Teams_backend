const { userApiResponses } = require('../../../constant/userApiResponses');
const instEventGuestServices = require('../../../services/api/instEventGuestServices');

const instEventGuestController = {

    addEventGuest: async (req, res) => {
        try {
            const event = await instEventGuestServices.addEventGuest(req, res);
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

    getEventGuests: async (req, res) => {
        try {
            const event = await instEventGuestServices.getEventGuests(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEventGuest.FETCH_EVENT_GUEST, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getEventTicket: async (req, res) => {
        try {
            const event = await instEventGuestServices.getEventTickets(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEventGuest.FETCH_TICKET, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    registeredEvent: async (req, res) => {
        try {
            const event = await instEventGuestServices.registeredEvent(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEvent.FETCH_EVENT_LIST, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    guestExistOrNot: async (req, res) => {
        try {
            const event = await instEventGuestServices.guestExistOrNot(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEvent.FETCH_DATA, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = instEventGuestController;
