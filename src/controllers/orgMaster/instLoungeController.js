const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const { userApiResponses } = require('../../constant/userApiResponses');
const instLongueServices = require('../../services/orgMaster/instLongueService');
const instUserLoungeServices = require('../../services/api/instLoungeServices');

// Create a new InstLongue
class instLoungeController {

    async getLongueList(req, res) {
        try {
            const responseData = await instLongueServices.getLongueList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.FETCH_LONGUE_LIST, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async approveRejectLongue(req, res) {
        try {
            const responseData = await instLongueServices.approveRejectLongue(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.LONGUE_UPDATED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async createLounge(req, res) {
        try {
            const responseData = await instLongueServices.createLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.LOUNGE_CREATED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async addToFavouriteLounge(req, res) {
        try {
            const responseData = await instUserLoungeServices.addToFavouriteLounge(req, res, true);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.ADD_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async removeFromFavouriteLongue(req, res) {
        try {
            const responseData = await instUserLoungeServices.removeFromFavouriteLongue(req, res, true);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.REMOVE_FAVOURITE_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async followUnfollowLounge(req, res, next) {
        try {
            const responseData = await instUserLoungeServices.followUnfollowLounge(req, res, next, true);
            return generateResponse(req, res, StatusCodes.OK, true, responseData.responseMsg);
        } catch (error) {
            console.log('error', error)
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async addCommentToLongue(req, res) {
        try {
            const responseData = await instUserLoungeServices.addCommentToLongue(req, res, true);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.ADD_COMMENT_SUCCESS, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async getAllLounges(req, res) {
        try {
            const responseData = await instUserLoungeServices.getAllLounges(req, res, true);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.instLounge.LONGUE_FETCHED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }

    async updateLounge(req, res) {
        try {
            const responseData = await instLongueServices.updateLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.LOUNGE_CREATED, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async deleteLounge(req, res) {
        try {
            const responseData = await instLongueServices.deleteLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.LOUNGE_DELETED);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async deleteMultipleLounges(req, res) {
        try {
            const responseData = await instLongueServices.deleteMultipleLounges(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.LOUNGE_DELETED);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async mulitpleCloseLongue(req, res) {
        try {
            const responseData = await instLongueServices.mulitpleCloseLongue(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLongue.LONGUE_UPDATED);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async getVoterList(req, res) {
        try {
            const responseData = await instLongueServices.getVoterList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLounge.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async closeLongue(req, res) {
        try {
            const responseData = await instLongueServices.closeLongue(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLounge.CLOSED_LOUNGE, responseData);
        } catch (error) {
            console.log('error', error)
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async undoCloseLounge(req, res) {
        try {
            const responseData = await instLongueServices.undoCloseLounge(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLounge.UNDO_LOUNGE, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async getFavouriteUserList(req, res) {
        try {
            const responseData = await instLongueServices.getFavouriteUserList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLounge.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

    async getLoungeFollowedList(req, res) {
        try {
            const responseData = await instLongueServices.getLoungeFollowedList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instLounge.FETCH_DATA, responseData);
        } catch (error) {
            console.log('error', error)
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = new instLoungeController();