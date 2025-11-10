
const orgSubAdminServices = require('../../services/orgMaster/orgSubAdminServices');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');

const orgSubAdminController = {
    addAdmin: async (req, res) => {
        try {
            const adminData = await orgSubAdminServices.addAdmin(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.subAdmin.ADD_ADMIN_SUCCESS, adminData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editAdmin: async (req, res) => {
        try {
            const adminData = await orgSubAdminServices.editAdmin(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.subAdmin.UPDATE_ADMIN_SUCCESS, adminData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getAdmins: async (req, res) => {
        try {
            const admins = await orgSubAdminServices.getAdmins(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.subAdmin.FETCH_ADMIN_SUCCESS, admins);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    activeDeactiveAdmin: async (req, res) => {
        try {
            const adminData = await orgSubAdminServices.activeDeactiveAdmin(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminData.data.admin.isActive ? orgAdminAPIResponse.subAdmin.ADMIN_ACTIVATED : orgAdminAPIResponse.subAdmin.ADMIN_DEACTIVATED, adminData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = orgSubAdminController;