
const express = require('express');
const router = express.Router();
const { validate } = require('express-validation');

const orgMasterModuleController = require('../controllers/orgMaster');
const orgMasterModuleValidator = require('../validator/orgMaster');

// =============================================================================================================================
// ================================================= Organisation MODULE APIs =========================================================
// =============================================================================================================================

router.get('/organisation/get-profile', orgMasterModuleController.orgAdminController.getProfileDetails);
router.post('/organisation/edit-profile', orgMasterModuleController.orgAdminController.editOrgProfile);
router.get('/organisation/get-dashboard-data', orgMasterModuleController.orgAdminController.getOrgDashboardData);

// Chapters APIs
router.post('/organisation/create-chapter', validate(orgMasterModuleValidator.orgChapterValidator.createOrgChapterValidator), orgMasterModuleController.orgChapterController.createOrgChapter);
router.post('/organisation/edit-chapter', validate(orgMasterModuleValidator.orgChapterValidator.editOrgChapterValidator), orgMasterModuleController.orgChapterController.editOrgChapter);
router.post('/organisation/active-deactive-chapter', validate(orgMasterModuleValidator.orgChapterValidator.activeDeactiveOrgChapterValidator), orgMasterModuleController.orgChapterController.activeDeactiveOrgChapter);
router.delete('/organisation/delete-chapter', validate(orgMasterModuleValidator.orgChapterValidator.deleteOrgChapterValidator), orgMasterModuleController.orgChapterController.deleteOrgChapter);
router.get('/organisation/get-chapters', orgMasterModuleController.orgChapterController.getOrgChapters);

module.exports = router;
