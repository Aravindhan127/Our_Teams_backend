const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const collegeDepartmentServices = require('../../services/orgMaster/collegeDepartmentServices');

const departmentController = {

    createDepartment: async (req, res) => {
        try {
            const deptData = await collegeDepartmentServices.createDepartment(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDepartment.COLG_DEPARTMENT_ADDED_SUCCESS, deptData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editDepartment: async (req, res) => {
        try {
            const updatedDeptData = await collegeDepartmentServices.editDepartment(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDepartment.COLG_DEPARTMENT_UPDATED_SUCCESS, updatedDeptData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteDepartment: async (req, res) => {
        try {
            await collegeDepartmentServices.deleteDepartment(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDepartment.COLG_DEPT_DELETED_SUCCESS);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getDepartments: async (req, res) => {
        try {
            const deptListData = await collegeDepartmentServices.getDepartments(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDepartment.FETCH_DEPARTMENT_LIST, deptListData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = departmentController;