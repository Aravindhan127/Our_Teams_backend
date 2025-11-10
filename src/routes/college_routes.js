
const express = require('express');
const router = express.Router();
const { validate } = require('express-validation');

const orgMasterModuleController = require('../controllers/orgMaster');
const orgMasterModuleValidator = require('../validator/orgMaster');

// =============================================================================================================================
// ================================================= College MODULE APIs =========================================================
// =============================================================================================================================

// organisation APIs
router.get('/college/get-profile', orgMasterModuleController.orgAdminController.getProfileCollegeDetails);
router.post('/college/edit-college', validate(orgMasterModuleValidator.orgAdminValidator.editProfileDetailsValidator), orgMasterModuleController.orgAdminController.editOrgProfile);
router.get('/college/get-dashboard-data', orgMasterModuleController.orgAdminController.getCollegeDashboardData);

// Degree APIs
router.post('/degree/create-degree', validate(orgMasterModuleValidator.degreeValidator.createDegreeTitleValidator), orgMasterModuleController.degreeController.createDegreeTitle);
router.post('/degree/edit-degree', validate(orgMasterModuleValidator.degreeValidator.editDegreeTitleValidator), orgMasterModuleController.degreeController.editDegreeTitle);
router.get('/degree/get-degrees', orgMasterModuleController.degreeController.getDegreeTitles);
router.delete('/degree/delete-degree', validate(orgMasterModuleValidator.degreeValidator.deleteDegreeTitleValidator), orgMasterModuleController.degreeController.deleteDegreeTitle);

// Department APIs
router.post('/department/create-department', validate(orgMasterModuleValidator.departmentValidator.createDepartmentValidator), orgMasterModuleController.departmentController.createDepartment);
router.post('/department/edit-department', validate(orgMasterModuleValidator.departmentValidator.editDepartmentValidator), orgMasterModuleController.departmentController.editDepartment);
router.delete('/department/delete-department', validate(orgMasterModuleValidator.departmentValidator.deleteDepartmentValidator), orgMasterModuleController.departmentController.deleteDepartment);
router.get('/department/get-departments', orgMasterModuleController.departmentController.getDepartments);

module.exports = router;
