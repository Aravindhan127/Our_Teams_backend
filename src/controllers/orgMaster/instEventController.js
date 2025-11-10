const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const instUserEventServices = require('../../services/api/instUserEventServices');
const instEventServices = require('../../services/orgMaster/instEventServices');

const instEventController = {

    addEvent: async (req, res) => {
        try {
            const event = await instEventServices.addEvent(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEvent.EVENT_ADDED_SUCCESS, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getEvent: async (req, res) => {
        try {
            const event = await instEventServices.getEvents(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEvent.FETCH_EVENT, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editEvent: async (req, res) => {
        try {
            const event = await instEventServices.editEvent(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEvent.EVENT_UPDATED_SUCCESS, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    addEventCategory: async (req, res) => {
        try {
            const eventCategory = await instEventServices.addEventCategory(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEventCategory.EVENT_CATEGORY_ADDED_SUCCESS, eventCategory);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getEventById: async (req, res, next) => {
        try {
            const event = await instUserEventServices.getEventById(req, res, next, true);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEvent.FETCH_EVENT, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editEventCategory: async (req, res) => {
        try {
            const eventCategory = await instEventServices.editEventCategory(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEventCategory.EVENT_CATEGORY_UPDATED_SUCCESS, eventCategory);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteEventCategory: async (req, res) => {
        try {
            await instEventServices.deleteEventCategory(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEventCategory.EVENT_CATEGORY_DELETED_SUCCESS);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getEventCategory: async (req, res) => {
        try {
            const eventCategory = await instEventServices.getEventCategory(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEventCategory.FETCH_EVENT_CATEGORY, eventCategory);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    generatePromoCode: async (req, res) => {
        try {
            const generatedPromoCode = await instEventServices.generatePromoCode(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.instEvent.PROMOCODE_GENERATED, generatedPromoCode);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }


}

module.exports = instEventController;
