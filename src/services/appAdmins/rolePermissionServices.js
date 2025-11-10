import {
    UserRole,
    Permission,
    RolePermission,
    OrgDetail,
    AppAdmin,
    OrgAdmin
} from "../../models";
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { Op, where } = require("sequelize");

const rolePermissionServices = {
    async getRoles(req, res) {
        const { orgId } = req.loggedInUser;

        const roles = await UserRole.findAll({
            where: { orgId: orgId || { [Op.is]: null } },
            include: [
                {
                    model: RolePermission,
                    as: 'rolePermissions',
                    include: [
                        {
                            model: Permission,
                            attributes: ['permissionId', 'permissionName'],
                        },
                    ],
                },
            ],
        });

        return { data: roles }
    },

    async getAllPermissions(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", type = "pagination", roleId } = req.query;

        let permissionIds = [];
        let orgData = orgId ? await OrgDetail.findOne({ where: { orgId } }) : null;
        let permissionType = orgId ? orgData.orgType : 'appAdmin';

        if (roleId) {
            const existingRole = await UserRole.findOne({ where: { roleId, orgId: orgId || { [Op.is]: null } } });
            if (!existingRole)
                throw new CustomError(adminAPIResponse.rolePermission.ROLE_NOT_FOUND, StatusCodes.NOT_FOUND);

            const existingPermissions = await RolePermission.findAll({
                where: { roleId, permissionFor: permissionType },
                attributes: ['permissionId'],
            });

            permissionIds = existingPermissions.map((perm) => perm.permissionId);
        }

        let orgType = null;
        if (orgId) {
            let orgData = await OrgDetail.findOne({ where: { orgId } });
            orgType = orgData.orgType;
        }
        const isPagination = type === "pagination";
        const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
        const queryLimit = isPagination ? parseInt(limit) : undefined;

        const searchCondition = {
            ...(search && {
                permissionName: {
                    [Op.like]: `%${search}%`,
                },
            }),
            ...(permissionIds.length && {
                permissionId: { [Op.in]: permissionIds }
            }),
            permissionFor: orgType || 'appAdmin',
        };

        const { rows: permissionsData, count: total } = await Permission.findAndCountAll({
            where: searchCondition,
            limit: queryLimit,
            offset
        });

        return {
            data: queryLimit ? {
                permissions: permissionsData,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: Number(page),
            } : {
                permissions: permissionsData,
                total
            }
        }
    },

    async createRolesWithPermission(req, res) {
        const { orgId } = req.loggedInUser;
        let { roleName, description, permissionIds = [] } = req.body;

        if (permissionIds.length <= 0) {
            throw new CustomError(adminAPIResponse.rolePermission.PERMISSION_LIMIT, StatusCodes.CONFLICT);
        }

        const existingRole = await UserRole.findOne({ where: { roleName, orgId: orgId || { [Op.is]: null } } });
        if (existingRole)
            throw new CustomError(adminAPIResponse.rolePermission.ROLE_NAME_EXIST, StatusCodes.CONFLICT);

        const newRole = await UserRole.create({
            roleName,
            description,
            orgId: orgId || null,
        });

        const validPermissions = await Permission.findAll({
            where: {
                permissionId: permissionIds,
            },
            attributes: ['permissionId'],
        });

        const validPermissionIds = validPermissions.map((perm) => perm.permissionId);
        if (validPermissionIds.length > 0) {
            const rolePermissions = permissionIds.map((permissionId) => ({
                roleId: newRole.roleId,
                permissionId,
            }));

            await RolePermission.bulkCreate(rolePermissions);
        }

        return {
            data: newRole,
        };
    },

    async deleteRole(req, res) {
        const { orgId } = req.loggedInUser;
        const { roleId } = req.query;

        const role = await UserRole.findOne({
            where: {
                roleId,
                orgId: orgId ? orgId : { [Op.is]: null }
            }
        });

        if (!role) {
            throw new CustomError(adminAPIResponse.rolePermission.ROLE_NOT_FOUND, StatusCodes.NOT_FOUND);
        }

        const adminWithRole = orgId ? await OrgAdmin.findOne({ where: { roleId } }) : await AppAdmin.findOne({ where: { roleId } });
        if (adminWithRole) {
            throw new CustomError(adminAPIResponse.rolePermission.ROLE_ASSIGNED_TO_ADMIN, StatusCodes.CONFLICT);
        }

        await RolePermission.destroy({ where: { roleId } });
        await UserRole.destroy({ where: { roleId } });

        return {
            message: adminAPIResponse.rolePermission.ROLE_DELETED
        };
    },

    async editRoleWithPermissions(req, res) {
        const { orgId } = req.loggedInUser;
        const { roleId, roleName, description, permissionIds = [] } = req.body;

        if (permissionIds.length <= 0) {
            throw new CustomError(adminAPIResponse.rolePermission.PERMISSION_LIMIT, StatusCodes.CONFLICT);
        }

        const existingRole = await UserRole.findOne({ where: { roleId, orgId: orgId || { [Op.is]: null } } });
        if (!existingRole) {
            throw new CustomError(adminAPIResponse.rolePermission.ROLE_NOT_FOUND, StatusCodes.NOT_FOUND);
        }

        if (roleName && roleName !== existingRole.roleName) {
            const roleWithSameName = await UserRole.findOne({ where: { roleName, orgId: orgId || { [Op.is]: null } } });
            if (roleWithSameName) {
                throw new CustomError(adminAPIResponse.rolePermission.ROLE_NAME_EXIST, StatusCodes.CONFLICT);
            }
        }

        await UserRole.update(
            {
                roleName: roleName || existingRole.roleName,
                description: description || existingRole.description,
            },
            { where: { roleId } }
        );

        if (permissionIds.length > 0) {
            const existingPermissions = await RolePermission.findAll({
                where: { roleId },
                attributes: ['permissionId'],
            });

            const existingPermissionIds = existingPermissions.map((perm) => perm.permissionId);
            const newPermissionIds = permissionIds.filter(
                (permissionId) => !existingPermissionIds.includes(permissionId)
            );

            const permissionIdsToRemove = existingPermissionIds.filter(
                (permissionId) => !permissionIds.includes(permissionId)
            );

            const validPermissions = await Permission.findAll({
                where: {
                    permissionId: newPermissionIds,
                },
                attributes: ['permissionId'],
            });

            const validPermissionIds = validPermissions.map((perm) => perm.permissionId);

            if (validPermissionIds.length > 0) {
                const rolePermissions = validPermissionIds.map((permissionId) => ({
                    roleId,
                    permissionId,
                }));

                await RolePermission.bulkCreate(rolePermissions);
            }

            if (permissionIdsToRemove.length > 0) {
                await RolePermission.destroy({
                    where: {
                        roleId,
                        permissionId: permissionIdsToRemove,
                    },
                });
            }
        }

        return {
            data: await UserRole.findByPk(roleId),
        };
    },

    async getRolesWithPermissions(req, res) {
        const { roleId } = req.query;
        const { orgId } = req.loggedInUser;

        let orgType = null;
        if (orgId) {
            let orgData = await OrgDetail.findOne({ where: { orgId } });
            orgType = orgData.orgType;
        }

        const role = await UserRole.findOne({
            where: { roleId },
            include: [
                {
                    model: RolePermission,
                    as: 'rolePermissions',
                    include: [
                        {
                            model: Permission,
                            attributes: ['permissionId', 'permissionName', 'description'],
                        },
                    ],
                },
            ],
        });

        if (!role) {
            throw new CustomError(adminAPIResponse.rolePermission.ROLE_NOT_FOUND, StatusCodes.NOT_FOUND);
        }

        const addedPermissions = role.rolePermissions.map((rp) => rp.permissionId);

        const permissionsWithFlags = await Permission.findAll({
            attributes: ['permissionId', 'permissionName', 'description', 'permissionFor'],
            where: { permissionFor: orgType || 'appAdmin' },
        }).then((allPermissions) =>
            allPermissions.map((permission) => ({
                permissionId: permission.permissionId,
                permissionName: permission.permissionName,
                description: permission.description,
                permissionFor: permission.permissionFor,
                isAddedPermission: addedPermissions.includes(permission.permissionId),
            }))
        );

        return {
            data: {
                roleId: role.roleId,
                roleName: role.roleName,
                description: role.description,
            },
            permissions: permissionsWithFlags,
        };

    }

}

module.exports = rolePermissionServices;