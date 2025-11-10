
const appAdminServices = require('../../services/appAdmins/appAdminServices');
const { adminAPIResponse } = require('../../constant/adminAPIResponse');

const appAdminController = {

    login: async (req, res) => {
        try {
            const userData = await appAdminServices.login(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.auth.LOGIN_ADMIN_SUCCESS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getProfileDetails: async (req, res) => {
        try {
            const userData = await appAdminServices.getProfileDetails(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.auth.FETCH_ADMIN_PROFILE_DETAILS, userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    forgotPasswordRequest: async (req, res) => {
        try {
            const userData = await appAdminServices.forgotPasswordRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.auth.FORGOT_PASSWORD_OTP_SEND(req.body.userEmail), userData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    verifyForgotPasswordOTP: async (req, res) => {
        try {
            const verifyUserData = await appAdminServices.verifyForgotPasswordOTP(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.auth.FORGOT_PASSWORD_OTP_VERIFIED_SUCCESS, verifyUserData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    resetForgotPassword: async (req, res) => {
        try {
            const resetPasswordResponse = await appAdminServices.resetForgotPassword(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.auth.PASSWORD_UPDATED_SUCCESS, resetPasswordResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getDashboardAnalyticData: async (req, res) => {
        try {
            const dashboardAnalyticDataResponse = await appAdminServices.getDashboardAnalyticData();
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.auth.FETCH_DASHBOARD_DATA, dashboardAnalyticDataResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getNotifications: async (req, res) => {
        try {
            const dashboardAnalyticDataResponse = await appAdminServices.getNotifications(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.notification.FETCH_DATA, dashboardAnalyticDataResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getUnreadNotificationCount: async (req, res) => {
        try {
            const responseData = await appAdminServices.getUnreadNotificationCount(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.notification.FETCH_DATA, responseData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    markAsReadAllNotification: async (req, res) => {
        try {
            await appAdminServices.markAsReadAllNotification(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.notification.NOTIFICATION_READ);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = appAdminController;