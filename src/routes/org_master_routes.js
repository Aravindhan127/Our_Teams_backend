
const express = require('express');
const router = express.Router();
const { validate } = require('express-validation');

const collegeAPIRoutes = require('./college_routes');
const organisationAPIRoutes = require('./organisation_routes');

const orgMasterModuleController = require('../controllers/orgMaster');
const orgMasterModuleValidator = require('../validator/orgMaster');

const appAdminModuleValidator = require("../validator/appAdmin");
const adminModuleController = require('../controllers/appAdmin');

const userModuleValidator = require("../validator/api");
const userModuleController = require('../controllers/api/v1')

// =============================================================================================================================
// ================================================= College Admin MODULE APIs =========================================================
// =============================================================================================================================

// Common APIs for college and organisation
router.post('/verify-forgot-password-otp', validate(orgMasterModuleValidator.orgAdminValidator.adminVerifyResetPasswordValidator), orgMasterModuleController.orgAdminController.verifyForgotPasswordOTP);
router.post('/reset-password', validate(orgMasterModuleValidator.orgAdminValidator.adminResetPasswordValidator), orgMasterModuleController.orgAdminController.resetForgotPassword);

// roles
router.get('/get-roles', orgMasterModuleController.commonApiController.getRoles);

// update password
router.post('/update-password', validate(orgMasterModuleValidator.orgAdminValidator.adminUpdatePasswordValidator), orgMasterModuleController.orgAdminController.updatePassword);

// subAdmin APIs
router.post('/sub-admin/add-admin', validate(orgMasterModuleValidator.orgSubAdminValidator.addSubAdminValidationSchema), orgMasterModuleController.orgSubAdminController.addAdmin);
router.post('/sub-admin/edit-admin', validate(orgMasterModuleValidator.orgSubAdminValidator.editSubAdminValidationSchema), orgMasterModuleController.orgSubAdminController.editAdmin);
router.get('/sub-admin/get-admins', orgMasterModuleController.orgSubAdminController.getAdmins);
router.post('/sub-admin/active-deactive-admin', validate(orgMasterModuleValidator.orgSubAdminValidator.activeDeactiveSubAdminValidationSchema), orgMasterModuleController.orgSubAdminController.activeDeactiveAdmin);

// College APIs
router.post('/org-user/approve-request', validate(orgMasterModuleValidator.instUserValidator.instUserRequestApproveValidator), orgMasterModuleController.instUserController.approvedRegisterRequest);
router.post('/org-user/reject-request', validate(orgMasterModuleValidator.instUserValidator.instUserRequestRejectValidator), orgMasterModuleController.instUserController.rejectRegisterRequest);
router.get('/org-user/get-users', validate(orgMasterModuleValidator.instUserValidator.instGetUsersValidator), orgMasterModuleController.instUserController.getAllInstUser);
router.post('/org-user/active-deactive-user', orgMasterModuleController.instUserController.activeDeactiveInstUser);
router.get('/org-user/get-user-details', orgMasterModuleController.instUserController.getUserDetails);
router.delete('/org-user/delete-user', validate(orgMasterModuleValidator.instUserValidator.deleteUserValidator), orgMasterModuleController.instUserController.deleteUserProfile);

// get notifications
router.get('/notification/get-notifications', orgMasterModuleController.orgAdminController.getNotifications);
router.get('/notification/mark-as-read', orgMasterModuleController.orgAdminController.markAsReadAllNotification);
router.get('/notification/get-unread-count', orgMasterModuleController.orgAdminController.getUnreadNotificationCount);
router.delete('/notification/delete', orgMasterModuleController.orgAdminController.deleteNotifications)

// roles and permission APIs
router.get('/role-permission/get-roles', adminModuleController.rolePermissionController.getRoles);
router.get('/role-permission/get-permissions', adminModuleController.rolePermissionController.getAllPermissions);
router.post('/role-permission/add-role-with-permissions', validate(appAdminModuleValidator.rolePermissionValidator.createRoleWithPermissionsValidator), adminModuleController.rolePermissionController.createRolesWithPermission);
router.post('/role-permission/edit-role-with-permissions', validate(appAdminModuleValidator.rolePermissionValidator.editRoleWithPermissionsValidator), adminModuleController.rolePermissionController.editRoleWithPermissions);
router.get('/role-permission/get-role-with-permissions', adminModuleController.rolePermissionController.getRolesWithPermissions);
router.delete('/role-permission/delete-role', validate(appAdminModuleValidator.rolePermissionValidator.deleteRoleValidator), adminModuleController.rolePermissionController.deleteRole);

//newsletter
router.post('/newsletter/add-newsletter', validate(orgMasterModuleValidator.instNewsLetterValidator.createInstNewsLetterValidator), orgMasterModuleController.newsLetterController.addNewsLetter);
router.post('/newsletter/edit-newsletter', validate(orgMasterModuleValidator.instNewsLetterValidator.editInstNewsLetterValidator), orgMasterModuleController.newsLetterController.editNewsLetter);
router.delete('/newsletter/delete-newsletter', validate(orgMasterModuleValidator.instNewsLetterValidator.deleteInstNewsLetterValidator), orgMasterModuleController.newsLetterController.deleteNewsLetter);
router.get('/newsletter/get-newsletters', validate(orgMasterModuleValidator.instNewsLetterValidator.getInstNewsLetterValidator), orgMasterModuleController.newsLetterController.getNewsLetters);

//user Invitation   
router.post('/user-invitation/send-invitation', orgMasterModuleController.userInvitationController.sendInvitation);
router.post('/user-invitation/send-invitation-user', orgMasterModuleController.userInvitationController.sendInvitationUser);
router.get('/user-invitation/get-invitations', orgMasterModuleController.userInvitationController.getInvitation);
router.post('/user-invitation/send-invitations-to-org-user', orgMasterModuleController.userInvitationController.sendInvationToOrgUser);
router.get('/user-invitation/get-invitations-to-org-user', orgMasterModuleController.userInvitationController.getInvitationForOrg);

//instLongue
router.post('/approve-reject-lounge', validate(orgMasterModuleValidator.instLoungeValidator.approveRejectLoungeValidator), orgMasterModuleController.instLoungeController.approveRejectLongue);
router.get('/get-lounges-list', validate(orgMasterModuleValidator.instLoungeValidator.getLoungeListValidator), orgMasterModuleController.instLoungeController.getLongueList);
router.post('/create-lounge', validate(orgMasterModuleValidator.instLoungeValidator.createLoungeValidator), orgMasterModuleController.instLoungeController.createLounge);
router.post('/update-lounge', validate(orgMasterModuleValidator.instLoungeValidator.updateLoungeValidator), orgMasterModuleController.instLoungeController.updateLounge);
router.delete('/delete-lounge', validate(orgMasterModuleValidator.instLoungeValidator.deleteLoungeValidator), orgMasterModuleController.instLoungeController.deleteLounge);
router.delete('/multiple-delete-lounge', validate(orgMasterModuleValidator.instLoungeValidator.deleteMultipleLoungeValidator), orgMasterModuleController.instLoungeController.deleteMultipleLounges);
router.get('/get-option-voter-list', validate(orgMasterModuleValidator.instLoungeValidator.getVoterDataValidator), orgMasterModuleController.instLoungeController.getVoterList);
router.post('/close-lounge', validate(orgMasterModuleValidator.instLoungeValidator.closeLoungeValidator), orgMasterModuleController.instLoungeController.closeLongue);
router.post('/multiple-close-lounge', validate(orgMasterModuleValidator.instLoungeValidator.multipleCloseLoungeValidator), orgMasterModuleController.instLoungeController.mulitpleCloseLongue);
router.post('/undo-close-lounge', validate(orgMasterModuleValidator.instLoungeValidator.closeLoungeValidator), orgMasterModuleController.instLoungeController.undoCloseLounge);
router.get('/get-lounge-comments', validate(userModuleValidator.instLoungeValidator.getLoungeCommentsValidator), userModuleController.instLoungeController.getLongueComments);
router.get('/get-lounge-followers', validate(userModuleValidator.instLoungeValidator.getLoungeCommentsValidator), orgMasterModuleController.instLoungeController.getLoungeFollowedList);
router.post('/add-to-favourite-lounge', validate(userModuleValidator.instLoungeValidator.addToFavouriteLoungeValidator), orgMasterModuleController.instLoungeController.addToFavouriteLounge);
router.post('/remove-from-favourite-lounge-list', validate(userModuleValidator.instLoungeValidator.addToFavouriteLoungeValidator), orgMasterModuleController.instLoungeController.removeFromFavouriteLongue);
router.get('/get-lounge-favourite-user-list', validate(userModuleValidator.instLoungeValidator.getLoungeCommentsValidator), orgMasterModuleController.instLoungeController.getFavouriteUserList);
router.post('/follow-unfollow-lounge', validate(userModuleValidator.instLoungeValidator.followUnfollowLoungeValidator), orgMasterModuleController.instLoungeController.followUnfollowLounge);
router.post('/add-comment-to-lounge', validate(userModuleValidator.instLoungeValidator.addCommentToLoungeValidator), orgMasterModuleController.instLoungeController.addCommentToLongue);
router.get('/get-all-lounges', validate(userModuleValidator.instLoungeValidator.getLoungeListValidator), orgMasterModuleController.instLoungeController.getAllLounges);

// documents
router.get('/documents/get-document', validate(appAdminModuleValidator.docsValidator.getDocsDataValidator), adminModuleController.documentController.getDocsData);
router.post('/documents/update-document', validate(appAdminModuleValidator.docsValidator.updateDocsDataValidator), adminModuleController.documentController.updateDocs);

// Chapters APIs
router.post('/create-chapter', validate(orgMasterModuleValidator.orgChapterValidator.createOrgChapterValidator), orgMasterModuleController.orgChapterController.createOrgChapter);
router.post('/edit-chapter', validate(orgMasterModuleValidator.orgChapterValidator.editOrgChapterValidator), orgMasterModuleController.orgChapterController.editOrgChapter);
router.post('/active-deactive-chapter', validate(orgMasterModuleValidator.orgChapterValidator.activeDeactiveOrgChapterValidator), orgMasterModuleController.orgChapterController.activeDeactiveOrgChapter);
router.delete('/delete-chapter', validate(orgMasterModuleValidator.orgChapterValidator.deleteOrgChapterValidator), orgMasterModuleController.orgChapterController.deleteOrgChapter);
router.get('/get-chapters', orgMasterModuleController.orgChapterController.getOrgChapters);

// Event APIs
router.post('/create-event', validate(orgMasterModuleValidator.instEventValidator.addEventValidator), orgMasterModuleController.instEventController.addEvent);
router.post('/edit-event', validate(orgMasterModuleValidator.instEventValidator.editEventValidator), orgMasterModuleController.instEventController.editEvent);
router.get('/get-events', validate(orgMasterModuleValidator.instEventValidator.getEventValidator), orgMasterModuleController.instEventController.getEvent);
router.get('/get-event-details', validate(userModuleValidator.instUserEventValidator.getEventByIdValidator), orgMasterModuleController.instEventController.getEventById);
router.get('/generate-promocode', orgMasterModuleController.instEventController.generatePromoCode)
router.get("/get-event-tickets", validate(userModuleValidator.instEventGuestValidator.getEventTicketValidator), userModuleController.instEventGuestController.getEventTicket)

// Event Category APIs
router.post('/add-event-category', validate(orgMasterModuleValidator.instEventValidator.addEventCategoryValidator), orgMasterModuleController.instEventController.addEventCategory);
router.get('/get-event-category', validate(orgMasterModuleValidator.instEventValidator.getEventCategoryValidator), orgMasterModuleController.instEventController.getEventCategory);
router.post('/edit-event-category', validate(orgMasterModuleValidator.instEventValidator.editEventCategoryValidator), orgMasterModuleController.instEventController.editEventCategory);
router.delete('/delete-event-category', validate(orgMasterModuleValidator.instEventValidator.deleteEventCategoryValidator), orgMasterModuleController.instEventController.deleteEventCategory);

//Event Guest APIs
router.post('/add-event-guest', validate(userModuleValidator.instEventGuestValidator.addEventGuestValidator), orgMasterModuleController.instEventGuestController.addEventGuest);
router.get('/get-event-guest-by-qrcode', validate(userModuleValidator.instEventGuestValidator.getEventGuestValidator), orgMasterModuleController.instEventGuestController.getEventGuestByQrCode);
router.post('/scan-multiple-event', validate(userModuleValidator.instEventGuestValidator.eventsScannedValidator), orgMasterModuleController.instEventGuestController.scanMultipleEvents);
router.get("/registered-event", validate(userModuleValidator.instEventGuestValidator.registeredEventValidator), orgMasterModuleController.instEventGuestController.registeredEvent)
router.get("/get-event-guests", validate(userModuleValidator.instEventGuestValidator.getEventGuestsValidator), orgMasterModuleController.instEventGuestController.getEventGuests);
router.get("/guest-exist-or-not", validate(userModuleValidator.instEventGuestValidator.guestExistOrNotValidator), userModuleController.instEventGuestController.guestExistOrNot);

// mail campaign
router.get("/get-sender-data", orgMasterModuleController.mailCampaignController.getSenderData);
router.post("/send-mail-campaign-to-user", validate(orgMasterModuleValidator.mailCompaignValidator.sendMailCompaignValidator), orgMasterModuleController.mailCampaignController.sendMailToUsers);
router.get("/get-campaign-list", validate(orgMasterModuleValidator.mailCompaignValidator.getCampaignsValidator), orgMasterModuleController.mailCampaignController.getCampaigns);

// organisation APIs
router.use(organisationAPIRoutes);

// college APIs
router.use(collegeAPIRoutes);

module.exports = router;
