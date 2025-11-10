const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const newsLetterServices = require('../../services/orgMaster/newsLetterServices');

const newsLetterController = {

    addNewsLetter: async (req, res) => {
        try {
            const newsletter = await newsLetterServices.addNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.newsLetter.NEWSLETTER_ADDED_SUCCESS, newsletter);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getNewsLetters: async (req, res) => {
        try {
            const newsletters = await newsLetterServices.getNewsLetters(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.newsLetter.FETCH_NEWSLETTER_LIST, newsletters);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editNewsLetter: async (req, res) => {
        try {
            const updatedNewsletterData = await newsLetterServices.editNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.newsLetter.NEWSLETTER_UPDATED_SUCCESS, updatedNewsletterData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteNewsLetter: async (req, res) => {
        try {
            await newsLetterServices.deleteNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.newsLetter.NEWSLETTER_DELETED_SUCCESS);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = newsLetterController;
