const { userApiResponses } = require('../../../constant/userApiResponses');
const instLoungeServices = require('../../../services/api/instLoungeServices');

class instLongueeController {

    async createLounge(req, res, next) {
        try {
            const responseData = await instLoungeServices.createLounge(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_CREATED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async updateLounge(req, res, next) {
        try {
            const responseData = await instLoungeServices.updateLounge(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_UPDATED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async followUnfollowLounge(req, res, next) {
        try {
            const responseData = await instLoungeServices.followUnfollowLounge(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, responseData.responseMsg);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async deleteLounge(req, res) {
        try {
            const responseData = await instLoungeServices.deleteLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_DELETED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async closeLongue(req, res) {
        try {
            const responseData = await instLoungeServices.closeLongue(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_CLOSED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getPublishedLoungeList(req, res) {
        try {
            const responseData = await instLoungeServices.getPublishedLoungeList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.FETCH_PUBLISHED_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getVoterList(req, res) {
        try {
            const responseData = await instLoungeServices.getVoterList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getPendingLongueList(req, res) {
        try {
            const responseData = await instLoungeServices.getPendingLongueList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.FETCH_PENDING_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async addCommentToLongue(req, res) {
        try {
            const responseData = await instLoungeServices.addCommentToLongue(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.ADD_COMMENT_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getLongueComments(req, res) {
        try {
            const responseData = await instLoungeServices.getLongueComments(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.FETCH_COMMENT_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async removeFromFavouriteLongue(req, res) {
        try {
            const responseData = await instLoungeServices.removeFromFavouriteLongue(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.REMOVE_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async addToFavouriteLounge(req, res) {
        try {
            const responseData = await instLoungeServices.addToFavouriteLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.ADD_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getFavouriteLounge(req, res) {
        try {
            const responseData = await instLoungeServices.getFavouriteLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.FETCH_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getFollowedLounge(req, res) {
        try {
            const responseData = await instLoungeServices.getFollowedLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.FETCH_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async undoCloseLounge(req, res) {
        try {
            const responseData = await instLoungeServices.undoCloseLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.UNDO_LOUNGE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getLongueList(req, res) {
        try {
            const responseData = await instLoungeServices.getLoungeList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_FETCHED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getAllLounges(req, res) {
        try {
            const responseData = await instLoungeServices.getAllLounges(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_FETCHED, responseData);
        } catch (error) {
            console.log('error', error)
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async addVoteOrRemoveVote(req, res) {
        try {
            const responseData = await instLoungeServices.addVoteOrRemoveVote(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, responseData.message);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = new instLongueeController();