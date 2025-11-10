import { orgAdminAPIResponse } from "../../constant/orgAdminAPIResponse";
import { AppAdmin, UserRole, OrgDetail, OrgAdmin, RolePermission, Permission } from "../../models";
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { hashPassword, generatePassword } = require("../../utils/passwordBcrypt");
const { Op } = require("sequelize");
const { sendEmailSubject } = require('../../constant');
const { issueAccessToken } = require("../../utils/jwtToken");
const { uploadDir } = require('../../constant');

const orgSubAdminController = {
    async addAdmin(req, res) {
        const { roleId, userEmail, firstName, lastName } = req.body;

        const isRoleExist = await UserRole.findOne({
            where: { roleId }
        });
        if (!isRoleExist)
            throw new CustomError(orgAdminAPIResponse.subAdmin.INCORRECT_ROLE_ID, StatusCodes.NOT_FOUND);

        const isSubAdminExist = await AppAdmin.findOne({
            where: { userEmail }
        });
        if (isSubAdminExist)
            throw new CustomError(orgAdminAPIResponse.subAdmin.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);

        let password = generatePassword();
        const generatedHashedPassword = await hashPassword(password);
        const adminData = await AppAdmin.create({
            userEmail, firstName, lastName, roleId, password: generatedHashedPassword
        });

        console.log(process.env.FRONTEND_BASE_URL_FOR_RESET_ADMIN)
        const mail_html = await getMailTemplate('send-login-invitation.ejs', {
            adminName: firstName + ' ' + lastName,
            appName: process.env.APP_NAME,
            dashboardUrl: process.env.FRONTEND_BASE_URL_FOR_RESET_ADMIN,
            email: userEmail,
            password: password,
        });
        sendMail(userEmail, sendEmailSubject.SEND_WELCOME_MAIL_TO_ADMIN, mail_html);

        return {
            data: adminData
        }
    },

    async editAdmin(req, res) {
        const { roleId, userEmail, firstName, lastName, password, appAdminId } = req.body;

        const [existingAdmin, isRoleExist] = await Promise.all([
            AppAdmin.findOne({ where: { appAdminId } }),
            UserRole.findOne({ where: { roleId } }),
        ]);

        if (!existingAdmin)
            throw new CustomError(orgAdminAPIResponse.subAdmin.ADMIN_NOT_FOUND, StatusCodes.NOT_FOUND);

        if (!isRoleExist)
            throw new CustomError(orgAdminAPIResponse.subAdmin.INCORRECT_ROLE_ID, StatusCodes.NOT_FOUND);

        if (userEmail && userEmail !== existingAdmin.userEmail) {
            const isEmailTaken = await AppAdmin.findOne({
                where: { userEmail, appAdminId: { [Op.ne]: appAdminId } },
            });
            if (isEmailTaken)
                throw new CustomError(orgAdminAPIResponse.subAdmin.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);
        }

        let updatedPassword = existingAdmin.password;
        if (password) {
            updatedPassword = await hashPassword(password);
        }

        await existingAdmin.update({
            roleId: roleId || existingAdmin.roleId,
            userEmail: userEmail || existingAdmin.userEmail,
            firstName: firstName || existingAdmin.firstName,
            lastName: lastName || existingAdmin.lastName,
            password: updatedPassword,
        });

        return {
            data: { adminData: existingAdmin },
        };
    },

    async getAdmins(req, res) {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        const { appAdminId } = req.loggedInUser;

        const whereConditions = {
            ...(search && {
                [Op.or]: [
                    { firstName: { [Op.like]: `%${search}%` } },
                    { lastName: { [Op.like]: `%${search}%` } },
                    { userEmail: { [Op.like]: `%${search}%` } },
                ],
            }),
            appAdminId: {
                [Op.notIn]: [appAdminId],
            },
        };

        const { rows: admins, count: total } = await AppAdmin.findAndCountAll({
            where: whereConditions,
            include: [
                {
                    model: UserRole, as: 'roles',
                    attributes: ['roleId', 'roleName'],
                },
            ],
            offset,
            limit: Number(limit),
            order: [['appAdminId', 'DESC']],
        });

        return {
            admins: admins,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page),
        };

    },

    async activeDeactiveAdmin(req, res) {
        const { appAdminId } = req.query;
        const admin = await AppAdmin.findOne({
            where: { appAdminId },
        });

        if (!admin)
            throw new CustomError(orgAdminAPIResponse.subAdmin.ADMIN_NOT_FOUND, StatusCodes.NOT_FOUND);

        const isActiveState = !admin.isActive;
        await admin.update({ isActive: isActiveState });

        return { data: { admin: admin.dataValues } };
    },

    async dashboardAccess(req, res) {
        const { orgId } = req.query;

        let orgData = await OrgDetail.findOne({ where: { orgId } });
        if (!orgData) {
            throw new CustomError(adminAPIResponse.org.INVALID_ORG_ID, StatusCodes.NOT_FOUND);
        }

        let adminUser = await OrgAdmin.findOne({ where: { userEmail: orgData.orgEmail } });
        let token = issueAccessToken({
            id: adminUser.orgAdminId,
            loginType: "orgAdmin",
        });

        const roles = await UserRole.findOne({
            where: { roleId: adminUser.dataValues.roleId },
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

        const permissions = roles ? roles.rolePermissions.map((rolePermission) => {
            const permission = rolePermission.Permission;
            return {
                permissionId: permission.permissionId,
                permissionName: permission.permissionName,
            };
        }) : [];

        delete adminUser.dataValues.password;
        adminUser.orgDetails = orgData;
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
        adminUser.orgDetails.logo = adminUser.orgDetails.logo ? `${baseUrl}${adminUser.orgDetails.logo}` : null;
        adminUser.orgDetails.brandingFile = adminUser.orgDetails.brandingFile ? `${baseUrl}${adminUser.orgDetails.brandingFile}` : null;

        return {
            data: {
                isDashboardAccess: true,
                loginType: 'orgAdmin',
                user: adminUser,
                isMasterAdmin: roles ? false : true,
                role: roles ? {
                    roleId: roles.roleId,
                    roleName: roles.roleName,
                    description: roles.description,
                    permissions
                } : {
                    roleId: null,
                    roleName: 'masterAdmin',
                    permissions: await Permission.findAll({
                        where: { permissionFor: adminUser.orgDetails.orgType },
                        attributes: ['permissionId', 'permissionName'],
                    })
                },
                token
            }
        };

    }
}

module.exports = orgSubAdminController;
