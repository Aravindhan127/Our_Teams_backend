
const documentServices = require('../../services/appAdmins/documentServices');
const { adminAPIResponse } = require('../../constant/adminAPIResponse');

const documentController = {
    updateDocs: async (req, res, next) => {
        try {
            const responseData = await documentServices.updateDocs(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.documents.UPDATE_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getDocsData: async (req, res) => {
        try {
            const responseData = await documentServices.getDocsData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.documents.GET_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = documentController;