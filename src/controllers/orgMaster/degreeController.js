
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const collegeDegreeServices = require('../../services/orgMaster/collegeDegreeServices');

const degreeController = {

    createDegreeTitle: async (req, res) => {
        try {
            const degreeData = await collegeDegreeServices.createDegreeTitle(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDegree.COLG_DEGREE_ADDED_SUCCESS, degreeData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editDegreeTitle: async (req, res) => {
        try {
            const updatedDegreeData = await collegeDegreeServices.editDegreeTitle(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDegree.COLG_DEGREE_UPDATED_SUCCESS, updatedDegreeData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteDegreeTitle: async (req, res) => {
        try {
            await collegeDegreeServices.deleteDegreeTitle(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDegree.COLG_DEGREE_DELETED_SUCCESS);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getDegreeTitles: async (req, res) => {
        try {
            const degreeListData = await collegeDegreeServices.getDegreeTitles(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.colgDegree.FETCH_DEGREE_LIST, degreeListData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = degreeController;