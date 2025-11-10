const orgAdminValidator = require('./orgAdminValidator');
const orgSubAdminValidator = require('./orgSubAdminValidator');
const degreeValidator = require('./degreeValidator');
const departmentValidator = require('./departmentValidator');
const instUserValidator = require('./instUserValidator');
const orgChapterValidator = require('./orgChapterValidator');
const instNewsLetterValidator = require('./instNewsLetterValidator');
const instLoungeValidator = require('./instLoungeValidator');
const instEventValidator = require('./instEventValidator');
const mailCompaignValidator = require('./mailCompaignValidator');

const orgMasterValidator = {
    orgAdminValidator: orgAdminValidator,
    orgSubAdminValidator: orgSubAdminValidator,
    degreeValidator: degreeValidator,
    departmentValidator: departmentValidator,
    instUserValidator: instUserValidator,
    orgChapterValidator: orgChapterValidator,
    instNewsLetterValidator: instNewsLetterValidator,
    instLoungeValidator: instLoungeValidator,
    mailCompaignValidator: mailCompaignValidator,
    instEventValidator: instEventValidator
}

module.exports = orgMasterValidator;