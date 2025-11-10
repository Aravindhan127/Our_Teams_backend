const { adminAPIResponse } = require('../../constant/adminAPIResponse');
const collegeDegreeServices = require('../../services/appAdmins/collegeDegreeServices');

const degreeController = {

    createDegreeTitle: async (req, res) => {
        try {
            const degreeData = await collegeDegreeServices.createDegreeTitle(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.colgDegree.COLG_DEGREE_ADDED_SUCCESS, degreeData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editDegreeTitle: async (req, res) => {
        try {
            const updatedDegreeData = await collegeDegreeServices.editDegreeTitle(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.colgDegree.COLG_DEGREE_UPDATED_SUCCESS, updatedDegreeData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getDegreeTitles: async (req, res) => {
        try {
            const degreeListData = await collegeDegreeServices.getDegreeTitles(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.colgDegree.FETCH_DEGREE_LIST, degreeListData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = degreeController;