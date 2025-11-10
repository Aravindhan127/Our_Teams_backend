const orgAdminServices = require('../../services/orgMaster/orgAdminServices');
const notificationServices = require('../../services/orgMaster/notificationServices');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');

const orgAdminController = {
    login: async (req, res) => {
        try {
            const userData = await orgAdminServices.login(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.LOGIN_ADMIN_SUCCESS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    forgotPasswordRequest: async (req, res) => {
        try {
            const userData = await orgAdminServices.forgotPasswordRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.FORGOT_PASSWORD_OTP_SEND(req.body.userEmail), userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    updatePassword: async (req, res) => {
        try {
            const userData = await orgAdminServices.updatePassword(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.UPDATE_PASSWORD, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    verifyForgotPasswordOTP: async (req, res) => {
        try {
            const verifyUserData = await orgAdminServices.verifyForgotPasswordOTP(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.FORGOT_PASSWORD_OTP_VERIFIED_SUCCESS, verifyUserData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    resetForgotPassword: async (req, res) => {
        try {
            const resetPasswordResponse = await orgAdminServices.resetForgotPassword(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.PASSWORD_UPDATED_SUCCESS, resetPasswordResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getProfileDetails: async (req, res) => {
        try {
            const userData = await orgAdminServices.getProfileDetails(req, res, 'organisation');
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.FETCH_ADMIN_PROFILE_DETAILS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editOrgProfile: async (req, res, next) => {
        try {
            const userData = await orgAdminServices.editOrgProfile(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.EDIT_ADMIN_PROFILE_DETAILS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getProfileCollegeDetails: async (req, res) => {
        try {
            const userData = await orgAdminServices.getProfileDetails(req, res, 'college');
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.auth.FETCH_ADMIN_PROFILE_DETAILS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getCollegeDashboardData: async (req, res) => {
        try {
            const userData = await orgAdminServices.getCollegeDashboardData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DASHBOARD_DATA, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getOrgDashboardData: async (req, res) => {
        try {
            const userData = await orgAdminServices.getOrgDashboardData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DASHBOARD_DATA, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getNotifications: async (req, res) => {
        try {
            const notidicationData = await notificationServices.getNotifications(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DATA, notidicationData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    markAsReadAllNotification: async (req, res) => {
        try {
            await notificationServices.markAsReadAllNotification(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.NOTIFICATION_READ);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getUnreadNotificationCount: async (req, res) => {
        try {
            const responseData = await notificationServices.getUnreadNotificationCount(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteNotifications: async (req, res) => {
        try {
            const responseData = await notificationServices.deleteNotifications(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = orgAdminController;