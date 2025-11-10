const { adminAPIResponse } = require('../../constant/adminAPIResponse');
const collegeDepartmentServices = require('../../services/appAdmins/collegeDepartmentServices');

const departmentController = {

    createDepartment: async (req, res) => {
        try {
            const deptData = await collegeDepartmentServices.createDepartment(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.colgDegree.COLG_DEGREE_ADDED_SUCCESS, deptData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editDepartment: async (req, res) => {
        try {
            const updatedDeptData = await collegeDepartmentServices.editDepartment(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.colgDegree.COLG_DEGREE_UPDATED_SUCCESS, updatedDeptData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getDepartments: async (req, res) => {
        try {
            const deptListData = await collegeDepartmentServices.getDepartments(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.colgDegree.FETCH_DEGREE_LIST, deptListData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = departmentController;