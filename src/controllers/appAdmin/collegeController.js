
const { adminAPIResponse } = require('../../constant/adminAPIResponse');
const collegeServices = require('../../services/appAdmins/collegeServices');

const collegeController = {
    createCollege: async (req, res, next) => {
        try {
            let collegeData = await collegeServices.createCollege(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.college.ADD_COLLEGE_SUCCESS, collegeData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editCollege: async (req, res, next) => {
        try {
            let collegeData = await collegeServices.editCollege(req, res, next, req.body);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.college.EDIT_COLLEGE_SUCCESS, collegeData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    acceptOrg: async (req, res, next) => {
        try {
            let collegeData = await collegeServices.acceptOrg(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.org.ACCEPT_ORG, collegeData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    rejectOrg: async (req, res, next) => {
        try {
            let collegeData = await collegeServices.rejectOrg(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.org.REJECT_ORG, collegeData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    activeDeactiveCollege: async (req, res) => {
        try {
            let collegeData = await collegeServices.activeDeactiveCollege(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, collegeData.data.collegeData.isActive ? adminAPIResponse.college.COLLEGE_ACTIVATED : adminAPIResponse.college.COLLEGE_DEACTIVATED, collegeData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getColleges: async (req, res) => {
        try {
            const collegeData = await collegeServices.getColleges(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.college.COLLEGES_RETRIEVED,
                {
                    data: collegeData
                }
            );

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getCollegeDetails: async (req, res) => {
        try {
            const collegeData = await collegeServices.getCollegeDetails(req, req.query.collegeId);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.college.GET_COLLEGE_DATA,
                {
                    data: { collegeData }
                }
            );

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

}

module.exports = collegeController;