
const instUserServices = require('../../services/orgMaster/instUserServices');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');

const instUserController = {
    approvedRegisterRequest: async (req, res) => {
        try {
            await instUserServices.approvedRegisterRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instUser.ACCEPT_USER_REQUEST_SUCCESS);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    rejectRegisterRequest: async (req, res) => {
        try {
            const userData = await instUserServices.rejectRegisterRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instUser.REJECT_USER_REQUEST_SUCCESS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteUserProfile: async (req, res) => {
        try {
            await instUserServices.deleteUserProfile(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instUser.DELETE_USER_REQUEST_SUCCESS);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getAllInstUser: async (req, res) => {
        try {
            const usersList = await instUserServices.getAllInstUser(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DATA, usersList);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    activeDeactiveInstUser: async (req, res) => {
        try {
            const responseData = await instUserServices.activeDeactiveInstUser(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, responseData.isActive ? orgAdminAPIResponse.instUser.ACTIVE_USER : orgAdminAPIResponse.instUser.DE_ACTIVE_USER);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getUserDetails: async (req, res) => {
        try {
            const userData = await instUserServices.getUserDetails(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instUser.FETCH_DATA, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = instUserController;