
const commonApiServices = require('../../services/orgMaster/commonApiServices');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');

const commonApiController = {
    getRoles: async (req, res) => {
        try {
            const roles = await commonApiServices.getRoles(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.commonApi.FETCH_ROLES, roles);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = commonApiController;