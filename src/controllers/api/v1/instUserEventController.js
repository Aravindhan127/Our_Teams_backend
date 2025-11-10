const { userApiResponses } = require('../../../constant/userApiResponses');
const instUserEventServices = require('../../../services/api/instUserEventServices');

const instUserEventController = {

    getEvent: async (req, res) => {
        try {
            const event = await instUserEventServices.getEvents(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEvent.FETCH_EVENT, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getEventById: async (req, res) => {
        try {
            const event = await instUserEventServices.getEventById(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instEvent.FETCH_EVENT, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = instUserEventController;
