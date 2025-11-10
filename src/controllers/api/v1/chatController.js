
const chatServices = require('../../../services/api/chatServices');
const { userApiResponses } = require('../../../constant/userApiResponses');

const chatController = {
    sendMessage: async (req, res, next) => {
        try {
            const responseData = await chatServices.sendMessage(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.chatModule.SEND_MSG, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getMessages: async (req, res) => {
        try {
            const responseData = await chatServices.getMessages(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.chatModule.GET_MSG_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = chatController;