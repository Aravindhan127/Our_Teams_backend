const userController = require('./userController');
const networkController = require('./networkController');
const chatController = require('./chatController');
const newsLetterController = require('./newsLetterController');
const instLoungeController = require('./instLoungeController');
const noticationController = require('./notificationController');
const instUserEventController = require('./instUserEventController');
const instEventGuestController = require('./instEventGuestController');
const mentorController = require('./mentorController');

const userModuleController = {
    userController: userController,
    mentorController: mentorController,
    networkController: networkController,
    noticationController: noticationController,
    chatController: chatController,
    newsLetterController: newsLetterController,
    instLoungeController: instLoungeController,
    instUserEventController: instUserEventController,
    instEventGuestController: instEventGuestController,
}

module.exports = userModuleController;