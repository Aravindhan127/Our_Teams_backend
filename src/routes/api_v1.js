const express = require('express');
const router = express.Router();
const { validate } = require('express-validation');

const userModuleValidator = require("../validator/api");
const userModuleController = require('../controllers/api/v1')

const appAdminModuleValidator = require("../validator/appAdmin");
const adminModuleController = require('../controllers/appAdmin');

// User APIs
router.post('/sign-up-otp-verify', validate(userModuleValidator.userValidator.userSignUpOTPVerifyValidator), userModuleController.userController.signUpOTPVerify);
router.post('/verify-forgot-password-otp', validate(userModuleValidator.userValidator.userVerifyResetPasswordValidator), userModuleController.userController.verifyForgotPasswordOTP);
router.post('/reset-password', validate(userModuleValidator.userValidator.userResetPasswordValidator), userModuleController.userController.resetForgotPassword);
router.get('/get-profile', userModuleController.userController.getProfileDetails);
router.delete('/delete-profile', userModuleController.userController.deleteUserProfile);
router.post('/edit-profile', userModuleController.userController.editProfile);
router.get('/is-user-exist', validate(userModuleValidator.userValidator.checkIsUserExist), userModuleController.userController.isUserExist);
router.get('/get-user-details', validate(userModuleValidator.userValidator.getProfileDetailsByIdValidator), userModuleController.userController.getProfileDetailsForNetwork);
router.get('/get-org-chapters', userModuleController.userController.getOrgChapters);
router.get('/get-activities', validate(userModuleValidator.userValidator.getUserActivitieValidator), userModuleController.userController.getActivities);
router.get('/get-common-list-data', validate(userModuleValidator.userValidator.getCommonListValidator), userModuleController.userController.getCommonData);

// organisation register
router.post('/user-organisation-register', validate(userModuleValidator.userValidator.userOrganisationRegisterValidator), userModuleController.userController.organisationRegister);
router.post('/organisation-user-update', validate(userModuleValidator.userValidator.userOrganisationRegisterValidator), userModuleController.userController.updateOrganisationUserProfile);

// collge User register
router.post('/user-college-register', validate(userModuleValidator.userValidator.userCollegeRegisterValidator), userModuleController.userController.collegeRegister);
router.post('/college-user-update', validate(userModuleValidator.userValidator.userCollegeRegisterValidator), userModuleController.userController.updateCollegeUserProfile),

    // get common data 
    router.get('/get-org-common-data', validate(userModuleValidator.userValidator.getCommonDataValidator), userModuleController.userController.getOrgCommonData);

// newtwork APIs
router.post('/get-network-users', validate(userModuleValidator.networkValidator.getNetworkUserValidator), userModuleController.networkController.getNewNetworkUser);
router.post('/send-network-request', validate(userModuleValidator.networkValidator.sendNetworkReqValidator), userModuleController.networkController.sendNetworkRequest);
router.post('/accept-network-request', validate(userModuleValidator.networkValidator.sendNetworkReqValidator), userModuleController.networkController.acceptNetworkRequest);
router.post('/withdraw-network-request', validate(userModuleValidator.networkValidator.sendNetworkReqValidator), userModuleController.networkController.withdrawNetworkRequest);
router.post('/reject-network-request', validate(userModuleValidator.networkValidator.sendNetworkReqValidator), userModuleController.networkController.rejectNetworkRequest);
router.post('/get-my-network', userModuleController.networkController.getMyNetwork);
router.post('/get-network-invitation', userModuleController.networkController.getNetworkInvitation);

// Chat module 
router.post('/send-message', validate(userModuleValidator.chatValidator.sendMsgValidator), userModuleController.chatController.sendMessage)
router.get('/get-messages', validate(userModuleValidator.chatValidator.getMsgListValidator), userModuleController.chatController.getMessages)

// NewsLetter module
router.get('/get-newsletter-list', validate(userModuleValidator.newsLetterValidator.getNewsLetterListValidator), userModuleController.newsLetterController.getNewsLetterList);
router.post('/add-comment-to-newsletter', validate(userModuleValidator.newsLetterValidator.addCommentToNewsLetterValidator), userModuleController.newsLetterController.addCommentToNewsLetter);
router.get('/get-newsletter-comments', validate(userModuleValidator.newsLetterValidator.getNewsLetterCommentsValidator), userModuleController.newsLetterController.getNewsLetterComments);
router.post('/add-to-favourite-newsletter', validate(userModuleValidator.newsLetterValidator.addToFavouriteNewsLetterValidator), userModuleController.newsLetterController.addToFavouriteNewsLetter);
router.post('/remove-from-favourite-newsletter-list', validate(userModuleValidator.newsLetterValidator.addToFavouriteNewsLetterValidator), userModuleController.newsLetterController.removeFromFavouriteNewsLetter);
router.get('/get-favourite-newsletter', validate(userModuleValidator.newsLetterValidator.getFavouriteNewsLetterValidator), userModuleController.newsLetterController.getFavouriteNewsLetter);
router.post('/save-newsletter', validate(userModuleValidator.newsLetterValidator.saveNewsLetterValidator), userModuleController.newsLetterController.saveNewsLetter);
router.post('/remove-newsletter-from-saved-list', validate(userModuleValidator.newsLetterValidator.saveNewsLetterValidator), userModuleController.newsLetterController.removeSaveNewsLetter);
router.get('/get-saved-newsletter', validate(userModuleValidator.newsLetterValidator.getSavedNewsLetterValidator), userModuleController.newsLetterController.getSavedNewsLetter);

//InstLounge module
router.post('/create-lounge', validate(userModuleValidator.instLoungeValidator.createLoungeValidator), userModuleController.instLoungeController.createLounge);
router.post('/update-lounge', validate(userModuleValidator.instLoungeValidator.updateLoungeValidator), userModuleController.instLoungeController.updateLounge);
router.post('/follow-unfollow-lounge', validate(userModuleValidator.instLoungeValidator.followUnfollowLoungeValidator), userModuleController.instLoungeController.followUnfollowLounge);
router.delete('/delete-lounge', validate(userModuleValidator.instLoungeValidator.deleteLoungeValidator), userModuleController.instLoungeController.deleteLounge);
router.post('/close-lounge', validate(userModuleValidator.instLoungeValidator.closeLoungeValidator), userModuleController.instLoungeController.closeLongue);
router.post('/undo-close-lounge', validate(userModuleValidator.instLoungeValidator.closeLoungeValidator), userModuleController.instLoungeController.undoCloseLounge);
router.get('/get-published-lounges-list', validate(userModuleValidator.instLoungeValidator.getPublishedLoungeListValidator), userModuleController.instLoungeController.getPublishedLoungeList);
router.get('/get-pending-lounges-list', validate(userModuleValidator.instLoungeValidator.getPendingLoungeListValidator), userModuleController.instLoungeController.getPendingLongueList);
router.post('/add-comment-to-lounge', validate(userModuleValidator.instLoungeValidator.addCommentToLoungeValidator), userModuleController.instLoungeController.addCommentToLongue);
router.post('/add-to-favourite-lounge', validate(userModuleValidator.instLoungeValidator.addToFavouriteLoungeValidator), userModuleController.instLoungeController.addToFavouriteLounge);
router.get('/get-favourite-lounge', validate(userModuleValidator.instLoungeValidator.getFavouriteLoungeValidator), userModuleController.instLoungeController.getFavouriteLounge);
router.get('/get-followed-lounge', validate(userModuleValidator.instLoungeValidator.getFavouriteLoungeValidator), userModuleController.instLoungeController.getFollowedLounge);
router.post('/remove-from-favourite-lounge-list', validate(userModuleValidator.instLoungeValidator.addToFavouriteLoungeValidator), userModuleController.instLoungeController.removeFromFavouriteLongue);
router.get('/get-lounge-comments', validate(userModuleValidator.instLoungeValidator.getLoungeCommentsValidator), userModuleController.instLoungeController.getLongueComments);
router.get('/get-lounge-list', validate(userModuleValidator.instLoungeValidator.getLoungeListValidator), userModuleController.instLoungeController.getLongueList);
router.post('/add-remove-poll-option', validate(userModuleValidator.instLoungeValidator.addVoteOrRemoveVoteValidator), userModuleController.instLoungeController.addVoteOrRemoveVote);
router.get('/get-option-voter-list', validate(userModuleValidator.instLoungeValidator.getVoterDataValidator), userModuleController.instLoungeController.getVoterList);
router.get('/get-all-lounges', validate(userModuleValidator.instLoungeValidator.getLoungeListValidator), userModuleController.instLoungeController.getAllLounges);

// notifications 
router.get('/get-notifications', userModuleController.noticationController.getNotifications);
router.get('/get-unread-notification-count', userModuleController.noticationController.getUnreadNotificationsCount);
router.get('/notification/mark-as-read', userModuleController.noticationController.markAsReadAllNotification);
router.delete('/notification/delete', userModuleController.noticationController.deleteNotifications)
router.post('/notification/update-settings', validate(userModuleValidator.instUserDeviceTokenValidator.notificationSettingValidator), userModuleController.noticationController.updateNotificationSettings);

// event apis
router.get('/get-event-list', validate(userModuleValidator.instUserEventValidator.getEventValidator), userModuleController.instUserEventController.getEvent);
router.get('/get-event-details', validate(userModuleValidator.instUserEventValidator.getEventByIdValidator), userModuleController.instUserEventController.getEventById);
// documents 
router.get('/documents/get-document', validate(appAdminModuleValidator.docsValidator.getDocsDataValidator), adminModuleController.documentController.getDocsData);

//Event Guest APIs
router.post('/add-event-guest', validate(userModuleValidator.instEventGuestValidator.addEventGuestValidator), userModuleController.instEventGuestController.addEventGuest);
router.get('/get-event-guest-by-qrcode', validate(userModuleValidator.instEventGuestValidator.getEventGuestValidator), userModuleController.instEventGuestController.getEventGuestByQrCode);
router.get("/get-event-guests", validate(userModuleValidator.instEventGuestValidator.getEventGuestsValidator), userModuleController.instEventGuestController.getEventGuests);
router.get("/get-event-tickets", validate(userModuleValidator.instEventGuestValidator.getEventTicketValidator), userModuleController.instEventGuestController.getEventTicket)
router.get("/registered-event", validate(userModuleValidator.instEventGuestValidator.registeredEventValidator), userModuleController.instEventGuestController.registeredEvent);
router.get("/guest-exist-or-not", validate(userModuleValidator.instEventGuestValidator.guestExistOrNotValidator), userModuleController.instEventGuestController.guestExistOrNot);

// mentor APIs
router.post('/update-mentor-details', validate(userModuleValidator.mentorValidator.createOrUpdateValidationSchema), userModuleController.mentorController.updateMentorDetails);
router.get('/get-mentor-details', userModuleController.mentorController.getMentorDetail);

//device token APIs
router.post('/manage-device-token', validate(userModuleValidator.instUserDeviceTokenValidator.addOrDeleteTokenValidator), userModuleController.userController.addOrDeleteDeviceToken);

module.exports = router;
