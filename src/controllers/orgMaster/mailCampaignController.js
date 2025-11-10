
const mailCampaignService = require('../../services/orgMaster/mailCampaignService');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');

const mailCampaignController = {
    getSenderData: async (req, res) => {
        try {
            let userData = await mailCampaignService.getSenderData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.mailCampaign.FETCH_DATA, userData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    sendMailToUsers: async (req, res) => {
        try {
            await mailCampaignService.sendMailToUsers(req, res);
            console.log("Mail sent successfully");
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.mailCampaign.SEND_MAIL_CAMPAIGN);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getCampaigns: async (req, res) => {
        try {
            const data = await mailCampaignService.getCampaigns(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.mailCampaign.FETCH_DATA, data);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = mailCampaignController;