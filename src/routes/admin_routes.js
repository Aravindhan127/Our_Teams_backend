const express = require('express');
const router = express.Router();
const { validate } = require('express-validation');

const appAdminModuleValidator = require("../validator/appAdmin");
const adminModuleController = require('../controllers/appAdmin');

const orgMasterModuleController = require('../controllers/orgMaster');

// =============================================================================================================================
// ================================================= ADMIN MODULE APIs =========================================================
// =============================================================================================================================

// admin APIs
router.get('/get-profile', adminModuleController.appAdminController.getProfileDetails);

// forgot password
router.post('/verify-forgot-password-otp', validate(appAdminModuleValidator.appAdminValidator.adminVerifyResetPasswordValidator), adminModuleController.appAdminController.verifyForgotPasswordOTP);
router.post('/reset-password', validate(appAdminModuleValidator.appAdminValidator.adminResetPasswordValidator), adminModuleController.appAdminController.resetForgotPassword);

// Get Dashboard data
router.get('/get-dashboard-data', adminModuleController.appAdminController.getDashboardAnalyticData);
router.get('/get-notifications', adminModuleController.appAdminController.getNotifications);
router.get('/get-notifications-unread-count', adminModuleController.appAdminController.getUnreadNotificationCount);
router.post('/notifications-mark-as-read', adminModuleController.appAdminController.markAsReadAllNotification);

// roles
router.get('/get-roles', orgMasterModuleController.commonApiController.getRoles);

// organisation APIs
router.post('/organisation/add-organisation', validate(appAdminModuleValidator.orgDetailValidator.createOrgDetailsValidator), adminModuleController.organisationController.createOrganisation);
router.post('/organisation/edit-organisation', validate(appAdminModuleValidator.orgDetailValidator.editOrgDetailsValidator), adminModuleController.organisationController.editOrganisation);
router.post('/organisation/active-deactive-organisation', validate(appAdminModuleValidator.orgDetailValidator.organisationActiveDeactiveValidator), adminModuleController.organisationController.activeDeactiveOrganisation);
router.get('/organisation/get-organisations', adminModuleController.organisationController.getOrganisations);
router.get('/organisation/get-organisation-details', validate(appAdminModuleValidator.orgDetailValidator.getOrganisationDetailsValidator), adminModuleController.organisationController.getOrganisationDetails);

// subAdmin APIs
router.post('/sub-admin/add-admin', validate(appAdminModuleValidator.adminSubAdminValidator.addSubAdminValidationSchema), adminModuleController.subAdminController.addAdmin);
router.post('/sub-admin/edit-admin', validate(appAdminModuleValidator.adminSubAdminValidator.editSubAdminValidationSchema), adminModuleController.subAdminController.editAdmin);
router.get('/sub-admin/get-admins', adminModuleController.subAdminController.getAdmins);
router.get('/get-dashboard-access', adminModuleController.subAdminController.dashboardAccess);
router.post('/sub-admin/active-deactive-admin', validate(appAdminModuleValidator.adminSubAdminValidator.activeDeactiveSubAdminValidationSchema), adminModuleController.subAdminController.activeDeactiveAdmin);

// College APIs
router.post('/college/add-college', validate(appAdminModuleValidator.orgDetailValidator.collegeCreateValidator), adminModuleController.collegeController.createCollege);
router.post('/college/edit-college', validate(appAdminModuleValidator.orgDetailValidator.collegeEditValidator), adminModuleController.collegeController.editCollege);
router.post('/college/active-deactive-college', validate(appAdminModuleValidator.orgDetailValidator.collegeActiveDeactiveValidator), adminModuleController.collegeController.activeDeactiveCollege);
router.get('/college/get-colleges', adminModuleController.collegeController.getColleges);
router.get('/college/get-college-details', validate(appAdminModuleValidator.orgDetailValidator.getCollegeDetailsValidator), adminModuleController.collegeController.getCollegeDetails);

router.post('/org/accept', validate(appAdminModuleValidator.orgDetailValidator.acceptRejectOrgValidator), adminModuleController.collegeController.acceptOrg);
router.post('/org/reject', validate(appAdminModuleValidator.orgDetailValidator.acceptRejectOrgValidator), adminModuleController.collegeController.rejectOrg);
router.get('/org-user/get-users', orgMasterModuleController.instUserController.getAllInstUser);
router.get('/org-user/get-user-details', orgMasterModuleController.instUserController.getUserDetails);

// Degree APIs
router.post('/degree/create-degree', validate(appAdminModuleValidator.degreeValidator.createDegreeTitleValidator), adminModuleController.degreeController.createDegreeTitle);
router.post('/degree/edit-degree', validate(appAdminModuleValidator.degreeValidator.editDegreeTitleValidator), adminModuleController.degreeController.editDegreeTitle);
router.get('/degree/get-degrees', adminModuleController.degreeController.getDegreeTitles);

// Department APIs
router.post('/department/create-department', validate(appAdminModuleValidator.departmentValidator.createDepartmentValidator), adminModuleController.departmentController.createDepartment);
router.post('/department/edit-department', validate(appAdminModuleValidator.departmentValidator.editDepartmentValidator), adminModuleController.departmentController.editDepartment);
router.get('/department/get-departments', adminModuleController.departmentController.getDepartments);

// roles and permission APIs
router.get('/role-permission/get-roles', adminModuleController.rolePermissionController.getRoles);
router.get('/role-permission/get-permissions', adminModuleController.rolePermissionController.getAllPermissions);
router.post('/role-permission/add-role-with-permissions', validate(appAdminModuleValidator.rolePermissionValidator.createRoleWithPermissionsValidator), adminModuleController.rolePermissionController.createRolesWithPermission);
router.post('/role-permission/edit-role-with-permissions', validate(appAdminModuleValidator.rolePermissionValidator.editRoleWithPermissionsValidator), adminModuleController.rolePermissionController.editRoleWithPermissions);
router.get('/role-permission/get-role-with-permissions', adminModuleController.rolePermissionController.getRolesWithPermissions);
router.delete('/role-permission/delete-role', validate(appAdminModuleValidator.rolePermissionValidator.deleteRoleValidator), adminModuleController.rolePermissionController.deleteRole);

// document
router.get('/documents/get-document', validate(appAdminModuleValidator.docsValidator.getDocsDataValidator), adminModuleController.documentController.getDocsData);
router.post('/documents/update-document', validate(appAdminModuleValidator.docsValidator.updateDocsDataValidator), adminModuleController.documentController.updateDocs);

module.exports = router;
