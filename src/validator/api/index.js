
const userValidator = require('./userValidator');
const networkValidator = require('./networkValidator');
const chatValidator = require('./chatValidator');
const newsLetterValidator = require('./newsLetterValidator');
const instLoungeValidator = require('./instLoungeValidator');
const instUserEventValidator = require('./instUserEventValidator');
const instEventGuestValidator = require('./instEventGuestValidator');
const instUserDeviceTokenValidator = require('./instUserDeviceTokenValidator');
const mentorValidator = require('./mentorValidator');

const userModuleValidator = {
    userValidator: userValidator,
    mentorValidator: mentorValidator,
    networkValidator: networkValidator,
    chatValidator: chatValidator,
    newsLetterValidator: newsLetterValidator,
    instLoungeValidator: instLoungeValidator,
    instUserEventValidator: instUserEventValidator,
    instEventGuestValidator: instEventGuestValidator,
    instUserDeviceTokenValidator: instUserDeviceTokenValidator,
}

module.exports = userModuleValidator;