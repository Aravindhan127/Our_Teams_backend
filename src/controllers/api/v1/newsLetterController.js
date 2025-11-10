const { userApiResponses } = require('../../../constant/userApiResponses');
const newsLetterServices = require('../../../services/api/newsLetterServices');

class newsLetterController {
    async getNewsLetterList(req, res) {
        try {
            const responseData = await newsLetterServices.getNewsLetterList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.FETCH_NEWSLETTER_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async addCommentToNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.addCommentToNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.ADD_COMMENT_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getNewsLetterComments(req, res) {
        try {
            const responseData = await newsLetterServices.getNewsLetterComments(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.FETCH_COMMENT_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async removeFromFavouriteNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.removeFromFavouriteNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.REMOVE_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async addToFavouriteNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.addToFavouriteNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.ADD_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getFavouriteNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.getFavouriteNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.FETCH_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async saveNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.saveNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.ADD_SAVE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async removeSaveNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.removeSaveNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.REMOVE_SAVE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getSavedNewsLetter(req, res) {
        try {
            const responseData = await newsLetterServices.getSavedNewsLetter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.newsLetter.FETCH_SAVE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = new newsLetterController();
