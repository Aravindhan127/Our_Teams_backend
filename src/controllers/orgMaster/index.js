const orgAdminController = require('./orgAdminController');
const commonApiController = require('./commonApiController');
const orgSubAdminController = require('./orgSubAdminController');
const degreeController = require('./degreeController');
const departmentController = require('./departmentController');
const orgChapterController = require('./orgChapterController');
const instUserController = require('./instUserController');
const newsLetterController = require('./newsLetterController');
const userInvitationController = require('./userInvitationController');
const instLoungeController = require('./instLoungeController');
const instEventController = require('./instEventController');
const instEventGuestController = require('./instEventGuestController');
const mailCampaignController = require('./mailCampaignController');

const orgMasterModuleController = {
    orgAdminController: orgAdminController,
    commonApiController: commonApiController,
    orgSubAdminController: orgSubAdminController,
    degreeController: degreeController,
    departmentController: departmentController,
    orgChapterController: orgChapterController,
    instUserController: instUserController,
    newsLetterController: newsLetterController,
    userInvitationController: userInvitationController,
    instLoungeController: instLoungeController,
    instEventController: instEventController,
    mailCampaignController: mailCampaignController,
    instEventGuestController: instEventGuestController,
}

module.exports = orgMasterModuleController;