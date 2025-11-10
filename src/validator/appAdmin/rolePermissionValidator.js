
const Joi = require('joi');

const rolePermissionValidator = {
    createRoleWithPermissionsValidator: {
        body: Joi.object({
            roleName: Joi.string().required(),
            description: Joi.string().optional(),
            permissionIds: Joi.array().optional()
        }),
    },

    deleteRoleValidator: {
        query: Joi.object({
            roleId: Joi.number().required(),
        }),
    },

    editRoleWithPermissionsValidator: {
        body: Joi.object({
            roleId: Joi.number().required(),
            roleName: Joi.string().required(),
            description: Joi.string().optional(),
            permissionIds: Joi.array().optional()
        }),
    },
}

module.exports = rolePermissionValidator;