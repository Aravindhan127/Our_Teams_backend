import { AppAdmin, AdminNotification, VerifyCode, AppUser, OrgDetail, UserRole, Permission, RolePermission } from "../../models";
const { verifyPassword, hashPassword } = require("../../utils/passwordBcrypt");
const { issueAccessToken } = require("../../utils/jwtToken");
const { UniqueOTP } = require("unique-string-generator");
const { sendEmailSubject } = require('../../constant');
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { Op } = require("sequelize");

const appadminServices = {
    async login(req, res) {
        const { email, password } = req.body;
        const { adminUser, token, loginType: loginUserType } = await adminLogin(email, password);
        const roles = await UserRole.findOne({
            where: { roleId: adminUser.roleId },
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

        return {
            data: {
                loginType: loginUserType,
                user: adminUser,
                token,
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
                        where: { permissionFor: 'appAdmin' },
                        attributes: ['permissionId', 'permissionName'],
                    })
                },
            }
        };
    },

    async getProfileDetails(req, res) {
        const { appAdminId } = req.loggedInUser;
        const user = await AppAdmin.findOne({
            where: {
                appAdminId,
                isActive: true
            },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });

        const roles = await UserRole.findOne({
            where: { roleId: user.roleId },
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

        return {
            data: {
                user: user,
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
                        where: { permissionFor: 'appAdmin' },
                        attributes: ['permissionId', 'permissionName'],
                    })
                }
            }
        }
    },

    async forgotPasswordRequest(req, res) {
        const { userEmail, userType = 'admin' } = req.body;
        let user = await AppAdmin.findOne({
            where: { userEmail },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });
        user.id = user.appAdminId;

        if (!user) {
            throw new CustomError(adminAPIResponse.auth.INCORRECT_EMAIL, StatusCodes.NOT_FOUND);
        }

        const OTP = process.env.EMAIL_IN_TEST_MODE == 'true' ? 1234 : UniqueOTP(4);
        const mail_html = await getMailTemplate('forgot-password-otp-send.ejs', {
            email: userEmail,
            OTP,
        });
        sendMail(userEmail, sendEmailSubject.FORGOT_PASSWORD, mail_html);

        let existingRequest = await VerifyCode.findOne({
            where: {
                userId: user.id,
                userType: userType,
                resetCd: true
            },
        });

        if (existingRequest) {
            existingRequest.verficationCd = OTP;
            existingRequest.resetCd = true;
            existingRequest.cdVerified = false;
            await existingRequest.save();
        } else {
            await VerifyCode.create({
                userId: user.id,
                userType: userType,
                verficationCd: OTP,
                resetCd: true
            });
        }

        const token = issueAccessToken({
            id: user.id,
            userType: userType,
            loginType: "forgotPassword",
        });

        return { data: { user, token } };
    },

    async verifyForgotPasswordOTP(req, res) {
        const { appAdminId: id } = req.loggedInUser;
        const { otp: passwordResetOtp, userType = 'admin' } = req.body;
        let user = await AppAdmin.findOne({
            where: { appAdminId: id },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });
        user.id = user.appAdminId;

        const passwordResetRequestData = await VerifyCode.findOne({
            where: {
                userId: user.appAdminId,
                userType: userType,
                verficationCd: passwordResetOtp,
                resetCd: true
            }
        });
        if (!passwordResetRequestData) {
            throw new CustomError(adminAPIResponse.auth.INCORRECT_OTP, StatusCodes.NOT_FOUND);
        }

        await VerifyCode.update({
            cdVerified: true,
            verficationCd: null
        }, {
            where: {
                userId: user.id,
                userType: userType,
                resetCd: true
            }
        });

        return { data: { user } }
    },

    async resetForgotPassword(req, res) {
        const { appAdminId: id } = req.loggedInUser;
        const { password, userType = 'admin' } = req.body;
        let user = await AppAdmin.findOne({
            where: { appAdminId: id },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });
        user.id = user.appAdminId;

        const passwordResetRequestData = await VerifyCode.findOne({
            where: {
                userId: user.id,
                userType: userType,
                resetCd: true
            }
        });
        if (!passwordResetRequestData || !passwordResetRequestData.cdVerified) {
            throw new CustomError(adminAPIResponse.auth.DO_OTP_VERIFICATION, StatusCodes.BAD_REQUEST);
        }

        const generatedHashedPassword = await hashPassword(password);
        await AppAdmin.update({
            password: generatedHashedPassword
        }, {
            where: { appAdminId: id }
        });

        await VerifyCode.destroy({
            where: {
                userId: user.id,
                userType: userType,
                resetCd: true
            }
        });
        return { data: { user } };

    },

    async getDashboardAnalyticData(req, res) {
        const [
            activeUsers,
            activeAdmin,
            inactiveAdmin,
            activeColleges,
            activeOrganisations,
            orgPendingCount,
            orgApprovedCount,
            orgRejectedCount,
            colgPendingCount,
            colgApprovedCount,
            colgRejectedCount,
        ] = await Promise.all([
            AppUser.count({ where: { isActive: true } }),
            AppAdmin.count({
                where: {
                    isActive: true,
                    roleId: { [Op.gt]: [0] }
                }
            }),
            AppAdmin.count({
                where: {
                    isActive: false,
                    roleId: { [Op.gt]: [0] }
                }
            }),
            OrgDetail.count({ where: { orgType: 'college' } }),
            OrgDetail.count({ where: { orgType: 'organisation' } }),

            OrgDetail.count({ where: { orgType: 'organisation', isApproved: false, isRejected: false } }),
            OrgDetail.count({ where: { orgType: 'organisation', isApproved: true } }),
            OrgDetail.count({ where: { orgType: 'organisation', isRejected: true } }),

            OrgDetail.count({ where: { orgType: 'college', isApproved: false, isRejected: false } }),
            OrgDetail.count({ where: { orgType: 'college', isApproved: true } }),
            OrgDetail.count({ where: { orgType: 'college', isRejected: true } }),

        ]);

        return {
            data: {
                activeUsers,
                inactiveAdmin,
                activeOrganisations,
                activeColleges,
                activeAdmin,
                orgPendingCount,
                orgApprovedCount,
                orgRejectedCount,
                colgPendingCount,
                colgApprovedCount,
                colgRejectedCount
            }
        }
    },

    async getNotifications(req, res) {
        const { page = 1, limit = 10 } = req.query;
        const { appAdminId } = req.loggedInUser;

        const offset = (page - 1) * limit;
        const notifications = await AdminNotification.findAndCountAll({
            where: {
                appAdminId: appAdminId
            },
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['notificationId', 'DESC']],
        });

        const enrichedNotifications = await Promise.all(
            notifications.rows.map(async (notification) => {
                if (notification.notificationType === 'completeOrgProfile') {
                    const orgDetail = await OrgDetail.findOne({
                        where: { orgId: notification.notificationIdentifier },
                        attributes: ['orgId', 'orgName', 'orgType', 'isApproved', 'isRejected'],
                    });
                    return {
                        ...notification.toJSON(),
                        orgDetail,
                    };
                }
                return notification.toJSON();
            })
        );

        const notificationIds = notifications.rows.map(n => n.notificationId);
        await AdminNotification.update(
            { isRead: true },
            {
                where: {
                    notificationId: notificationIds,
                    isRead: false
                }
            }
        );

        return {
            total: notifications.count,
            page: parseInt(page),
            limit: parseInt(limit),
            data: enrichedNotifications,
        };
    },

    async getUnreadNotificationCount(req, res) {
        const { appAdminId } = req.loggedInUser;
        const unreadCount = await AdminNotification.count({
            where: {
                appAdminId: appAdminId,
                isRead: false,
            },
        });

        return {
            unreadCount,
        };
    },

    async markAsReadAllNotification(req, res) {
        const { appAdminId } = req.loggedInUser;
        await AdminNotification.update({ isRead: true }, {
            where: {
                appAdminId: appAdminId,
                isRead: false
            }
        });

        return;
    },

}

module.exports = appadminServices;

// admin login 
const adminLogin = async (email, password) => {
    let adminUser = await AppAdmin.findOne({
        where: { userEmail: email, isActive: true }
    });

    if (!adminUser) {
        throw new CustomError(adminAPIResponse.auth.INCORRECT_EMAIL, StatusCodes.NOT_FOUND);
    }

    const isMatch = await verifyPassword(password, adminUser.password);
    if (!isMatch) {
        throw new CustomError(adminAPIResponse.auth.INCORRECT_PASSWORD, StatusCodes.BAD_REQUEST);
    }

    let token = issueAccessToken({
        id: adminUser.appAdminId,
        loginType: "admin",
    });

    delete adminUser.dataValues.password;
    return { adminUser, token, loginType: 'admin' };
}
