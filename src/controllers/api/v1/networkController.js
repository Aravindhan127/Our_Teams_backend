
const networkServices = require('../../../services/api/networkServices');
const { userApiResponses } = require('../../../constant/userApiResponses');

const networkController = {
    getNewNetworkUser: async (req, res) => {
        try {
            const responseData = await networkServices.getNewNetworkUser(req, res, 'org');
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.FETCH_NETWOR_USER_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getMyNetwork: async (req, res) => {
        try {
            const responseData = await networkServices.getMyNetwork(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.FETCH_NETWOR_USER_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getNetworkInvitation: async (req, res) => {
        try {
            const responseData = await networkServices.getNetworkInvitation(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.FETCH_NETWOR_USER_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    sendNetworkRequest: async (req, res) => {
        try {
            const sendRequestResponse = await networkServices.sendNetworkRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.SEND_CONNECTION_REQUEST, sendRequestResponse);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    acceptNetworkRequest: async (req, res) => {
        try {
            const responseData = await networkServices.acceptNetworkRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.ACCEPTED_CONNECTION_REQUEST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    rejectNetworkRequest: async (req, res) => {
        try {
            const responseData = await networkServices.rejectNetworkRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.REJECTED_CONNECTION_REQUEST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    withdrawNetworkRequest: async (req, res) => {
        try {
            const responseData = await networkServices.withdrawNetworkRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.network.WITHDRAW_CONNECTION_REQUEST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = networkController;