
const rolePermissionServices = require('../../services/appAdmins/rolePermissionServices');
const { adminAPIResponse } = require('../../constant/adminAPIResponse');

const rolePermissionController = {
    createRolesWithPermission: async (req, res, next) => {
        try {
            const roleData = await rolePermissionServices.createRolesWithPermission(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.rolePermission.CREATE_ROLE, roleData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editRoleWithPermissions: async (req, res, next) => {
        try {
            const roleData = await rolePermissionServices.editRoleWithPermissions(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.rolePermission.EDIT_ROLE, roleData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteRole: async (req, res, next) => {
        try {
            await rolePermissionServices.deleteRole(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.rolePermission.ROLE_DELETED);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getRolesWithPermissions: async (req, res) => {
        try {
            const rolesData = await rolePermissionServices.getRolesWithPermissions(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.rolePermission.FETCH_LIST, rolesData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getRoles: async (req, res) => {
        try {
            const rolesData = await rolePermissionServices.getRoles(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.rolePermission.FETCH_LIST, rolesData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getAllPermissions: async (req, res) => {
        try {
            const permissionData = await rolePermissionServices.getAllPermissions(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.rolePermission.FETCH_LIST, permissionData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = rolePermissionController;