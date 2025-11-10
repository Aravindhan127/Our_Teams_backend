const { userApiResponses } = require('../../../constant/userApiResponses');
const mentorServices = require('../../../services/api/mentorServices');

const mentorController = {

    updateMentorDetails: async (req, res) => {
        try {
            const event = await mentorServices.updateMentorDetails(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.mentor.UPDATE_MENTOR_DETAILS, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getMentorDetail: async (req, res) => {
        try {
            const event = await mentorServices.getMentorDetail(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.mentor.FETCH_DATA, event);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = mentorController;
