
const notificationServices = require('../../../services/api/notificationServices');
const { userApiResponses } = require('../../../constant/userApiResponses');
const { orgAdminAPIResponse } = require('../../../constant/orgAdminAPIResponse');
const { pushNotifications } = require('../../../helpers/push-notification');

const NoticationController = {
    getNotifications: async (req, res, next) => {
        try {
            const responseData = await notificationServices.getNotifications(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.notifications.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getUnreadNotificationsCount: async (req, res, next) => {
        try {
            const responseData = await notificationServices.getUnreadNotificationsCount(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.notifications.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    markAsReadAllNotification: async (req, res) => {
        try {
            await notificationServices.markAsReadAllNotification(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.NOTIFICATION_READ);
        } catch (error) {
            console.log('error', error)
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
    },

    testPushNotification: async (req, res) => {
        try {
            // const responseData = await sendPushNotifications(9, req.body.title, req.body.description, req.body.data || { loungeId: 3 });
            const responseData = await pushNotifications([req.body.token], req.body.title, req.body.description, req.body.data || {});
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    updateNotificationSettings: async (req, res) => {
        try {
            const fetchData = await notificationServices.updateNotificationSettings(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.UPDATE_DATA, fetchData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = NoticationController;