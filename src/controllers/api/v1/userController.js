const userServices = require('../../../services/api/userServices');
const organisationAuthServices = require('../../../services/api/organisationAuthServices');
const commonDataServices = require('../../../services/api/commonDataServices');
const collegeUserServices = require('../../../services/api/collegeUserServices');
const { userApiResponses } = require('../../../constant/userApiResponses');

const userController = {

    login: async (req, res) => {
        try {
            const userLoginResponseData = await userServices.login(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_LOGGED_IN_SUCCESS, userLoginResponseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getProfileDetailsById: async (req, res) => {
        try {
            const userData = await userServices.getProfileDetailsById(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_FETCH_DATA, userData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getProfileDetailsForNetwork: async (req, res) => {
        try {
            const userData = await userServices.getProfileDetailsForNetwork(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_FETCH_DATA, userData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getOrgChapters: async (req, res) => {
        try {
            const orgChapters = await userServices.getOrgChapters(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.FETCH_DATA, orgChapters);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getActivities: async (req, res) => {
        try {
            const responseData = await userServices.getActivities(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    userRegister: async (req, res, next) => {
        try {
            const userRegisterResponseData = await userServices.userRegister(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_REGISTER_SUCCESS, userRegisterResponseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    signUpOTPVerify: async (req, res, next) => {
        try {
            const signUpOTPVerifyResponseData = await userServices.signUpOTPVerify(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.SINGUP_OTP_VERIFIED, signUpOTPVerifyResponseData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    resendOTPtoSignUpUser: async (req, res, next) => {
        try {
            const signUpOTPVerifyResponseData = await userServices.resendOTPtoSignUpUser(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.SINGUP_OTP_RESEND, signUpOTPVerifyResponseData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getProfileDetails: async (req, res) => {
        try {
            const getUserProfileResponseData = await userServices.getProfileDetails(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_FETCH_DATA, getUserProfileResponseData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    editProfile: async (req, res, next) => {
        try {
            const responseData = await userServices.editProfile(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.UPDATE_PROFILE, responseData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    forgotPasswordRequest: async (req, res) => {
        try {
            const forgotPasswordRequestResponse = await userServices.forgotPasswordRequest(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.FORGOT_PASSWORD_OTP_SEND_MSG, forgotPasswordRequestResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    verifyForgotPasswordOTP: async (req, res) => {
        try {
            const verifyForgotPasswordOTP = await userServices.verifyForgotPasswordOTP(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.OTP_HAS_BEEN_VERIFIED, verifyForgotPasswordOTP);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    resetForgotPassword: async (req, res) => {
        try {
            const resetForgotPasswordResponse = await userServices.resetForgotPassword(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.PASSWORD_UPDATED_SUCCESS, resetForgotPasswordResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    organisationRegister: async (req, res, next) => {
        try {
            const organisationResiterResponse = await organisationAuthServices.organisationRegister(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_REQUEST_SEND, organisationResiterResponse);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    collegeRegister: async (req, res, next) => {
        try {
            const collegeRegisterResponse = await collegeUserServices.collegeRegister(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_REQUEST_SEND, collegeRegisterResponse);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    updateCollegeUserProfile: async (req, res, next) => {
        try {
            const updateProfileData = await collegeUserServices.updateCollegeUserProfile(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.PROFILE_UPDATE, updateProfileData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    deleteUserProfile: async (req, res, next) => {
        try {
            await userServices.deleteUserProfile(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.PROFILE_DELETED);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    updateOrganisationUserProfile: async (req, res, next) => {
        try {
            const updateProfileData = await organisationAuthServices.updateOrganisationUserProfile(req, res, next);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.PROFILE_UPDATE, updateProfileData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getCommonData: async (req, res) => {
        try {
            const responseData = await commonDataServices.getCommonData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.FETCH_DATA, responseData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    isUserExist: async (req, res) => {
        try {
            const userData = await userServices.isUserExist(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.USER_FETCH_DATA, userData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getOrgList: async (req, res) => {
        try {
            const collegeRegisterResponse = await userServices.getOrgList(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.FETCH_DATA_SUCCESS, collegeRegisterResponse);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    getOrgCommonData: async (req, res) => {
        try {
            const fetchData = await userServices.getOrgCommonData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, userApiResponses.user.FETCH_DATA_SUCCESS, fetchData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    },

    addOrDeleteDeviceToken: async (req, res) => {
        try {
            const response = req.body.type === 'add' ? userApiResponses.instDeviceToken.DEVICE_TOKEN_ADDED_SUCCESS : userApiResponses.instDeviceToken.DEVICE_TOKEN_DELETED;
            const fetchData = await userServices.addOrDeleteDeviceToken(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, response, fetchData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || userApiResponses.INTERNAL_SERVER_ERROR);
        }
    }
}

module.exports = userController;