
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const userInvitationServices = require('../../services/orgMaster/userInvitationServices');

const userInvitationController = {

    sendInvitation: async (req, res) => {
        try {
            const invitationData = await userInvitationServices.sendInvitation(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.userInvitation.USER_INVITATION_SUCCESS, invitationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    sendInvitationUser: async (req, res) => {
        try {
            const invitationData = await userInvitationServices.sendInvitationToUser(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.userInvitation.USER_INVITATION_SUCCESS, invitationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    sendInvationToOrgUser: async (req, res) => {
        try {
            const invitationData = await userInvitationServices.sendInvationToOrgUser(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.userInvitation.USER_INVITATION_SUCCESS, invitationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getInvitationForOrg: async (req, res) => {
        try {
            const invitationData = await userInvitationServices.getInvitationForOrg(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.userInvitation.GET_INVITATIONS, invitationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getInvitation: async (req, res) => {
        try {
            const invitationData = await userInvitationServices.getInvitation(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.userInvitation.GET_INVITATIONS, invitationData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = userInvitationController;