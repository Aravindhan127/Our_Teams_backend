const appAdminController = require('./appAdminController');
const organisationController = require('./organisationController');
const collegeController = require('./collegeController');
const subAdminController = require('./subAdminController');
const degreeController = require('./degreeController');
const departmentController = require('./departmentController');
const rolePermissionController = require('./rolePermissionController');
const documentController = require('./documentController');

const adminModuleController = {
    appAdminController: appAdminController,
    documentController: documentController,
    organisationController: organisationController,
    collegeController: collegeController,
    subAdminController: subAdminController,
    degreeController: degreeController,
    departmentController: departmentController,
    rolePermissionController: rolePermissionController
}

module.exports = adminModuleController;