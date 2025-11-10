// routes/routes.js
const express = require('express');
const router = express.Router();

const { validate } = require('express-validation');

const appAdminModuleValidator = require("../validator/appAdmin");
const adminModuleController = require('../controllers/appAdmin');

const userModuleValidator = require('../validator/api');
const userModuleController = require('../controllers/api/v1');

const orgMasterModuleController = require('../controllers/orgMaster');
const orgMasterModuleValidator = require('../validator/orgMaster');

const commonDataController = require('../controllers/commonDataController');
const commonDataValidator = require('../validator/commonDataValidator');

// Admin APIs
router.post('/admin/login', validate(appAdminModuleValidator.appAdminValidator.adminLoginValidationSchema), adminModuleController.appAdminController.login);
router.post('/admin/forgot-password-request', validate(appAdminModuleValidator.appAdminValidator.adminForgotPasswordValidator), adminModuleController.appAdminController.forgotPasswordRequest)

// User APIs
router.post('/user/sign-up', validate(userModuleValidator.userValidator.userRegisterValidationSchema), userModuleController.userController.userRegister);
router.post('/user/login', validate(userModuleValidator.userValidator.userLoginValidationSchema), userModuleController.userController.login);
router.post('/user/forgot-password-request', validate(userModuleValidator.userValidator.userForgotPasswordValidator), userModuleController.userController.forgotPasswordRequest)
router.post('/user/resent-signup-otp', validate(userModuleValidator.userValidator.resendOTPtoSignUpUserValidator), userModuleController.userController.resendOTPtoSignUpUser)

// Org admin APIs
router.post('/org/login', validate(orgMasterModuleValidator.orgAdminValidator.adminLoginValidationSchema), orgMasterModuleController.orgAdminController.login);
router.post('/org/forgot-password-request', validate(orgMasterModuleValidator.orgAdminValidator.adminForgotPasswordValidator), orgMasterModuleController.orgAdminController.forgotPasswordRequest)

router.get('/org/get-org-list', validate(commonDataValidator.gerOrgListValidator), userModuleController.userController.getOrgList);
router.get('/get-common-list-data', validate(commonDataValidator.getCommonDataValidator), commonDataController.getCommonData);
router.get('/run-migrations', commonDataController.runMigrations),

    router.get('/documents/get-document', validate(appAdminModuleValidator.docsValidator.getDocsDataValidator), adminModuleController.documentController.getDocsData);
router.post('/test-push-notification', userModuleController.noticationController.testPushNotification);

router.get('/unsubscribe-email/:token', commonDataController.unsubscribeEmail)
// router.get('/swith-db', commonDataController.multipleDBSwitcchDemo);

// version APIs 
router.get('/get-device-version', validate(commonDataValidator.gerDeviceVersionValidator), commonDataController.getDeviceVersion)
router.post('/update-device-version', validate(commonDataValidator.updateDeviceVersionValidator), commonDataController.updateDeviceVersion)

module.exports = router;
