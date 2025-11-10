const organisationServices = require('../../services/appAdmins/organisationServices');
const { adminAPIResponse } = require('../../constant/adminAPIResponse');

const organisationController = {

    createOrganisation: async (req, res, next) => {
        try {
            const organisationData = await organisationServices.createOrganisation(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.org.ORG_ADDED_SUCCESSFULLY, organisationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editOrganisation: async (req, res, next) => {
        try {
            const organisationData = await organisationServices.editOrganisation(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.org.UPDATE_ORG_SUCCESS, organisationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    activeDeactiveOrganisation: async (req, res) => {
        try {
            const organisationData = await organisationServices.activeDeactiveOrganisation(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, organisationData.data.organisationData.isActive ? adminAPIResponse.org.ORG_ACTIVATED : adminAPIResponse.org.ORG_DEACTIVATED,
                organisationData
            );
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getOrganisations: async (req, res, next) => {
        try {
            const getOrgData = await organisationServices.getOrganisations(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.org.FETCH_ORGs_DATA, getOrgData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getOrganisationDetails: async (req, res, next) => {
        try {
            const organisationData = await organisationServices.getOrganisationDetails(req, req.query.organisationId);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.org.FETCH_ORG_DATA, organisationData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    }

}

module.exports = organisationController;