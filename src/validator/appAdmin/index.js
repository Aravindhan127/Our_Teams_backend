
const appAdminValidator = require('./appAdminValidator');
const orgDetailValidator = require('./orgDetailValidator');
const adminSubAdminValidator = require('./adminSubAdminValidator');
const degreeValidator = require('./degreeValidator');
const departmentValidator = require('./departmentValidator');
const rolePermissionValidator = require('./rolePermissionValidator');
const docsValidator = require('./docsValidator');

const appAdminModuleValidator = {
    appAdminValidator: appAdminValidator,
    orgDetailValidator: orgDetailValidator,
    adminSubAdminValidator: adminSubAdminValidator,
    degreeValidator: degreeValidator,
    departmentValidator: departmentValidator,
    docsValidator: docsValidator,
    rolePermissionValidator: rolePermissionValidator
}

module.exports = appAdminModuleValidator;