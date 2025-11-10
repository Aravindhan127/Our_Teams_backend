
import {
    OrgAdmin,
    VerifyCode,
    AdminNotification,
    OrgDetail,
    RolePermission,
    Permission,
    UserRole,
    InstCollegeProgram,
    AppAdmin,
    InstCollegeUser,
    InstCollegeDegree,
    InstCollegeDepartment,
    InstOrgUser,
    InstLounge,
    InstOrgChapter
} from "../../models";
const CustomError = require('../../utils/customError');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { verifyPassword, hashPassword, generatePassword } = require("../../utils/passwordBcrypt");
const { issueAccessToken } = require("../../utils/jwtToken");
const { UniqueOTP } = require("unique-string-generator");
const { uploadDir, sendEmailSubject } = require('../../constant');
const { Op, Sequelize } = require('sequelize');

const orgAdminServices = {
    async login(req, res) {
        const { userEmail, password } = req.body;

        let adminUser = await OrgAdmin.findOne({
            where: { userEmail: userEmail, isActive: true },
            include: [
                {
                    model: OrgDetail,
                    as: 'orgDetails',
                    where: { isActive: true },
                },
            ],
        });

        if (!adminUser) {
            throw new CustomError(orgAdminAPIResponse.auth.INCORRECT_EMAIL, StatusCodes.NOT_FOUND);
        }

        const isMatch = await verifyPassword(password, adminUser.password);
        if (!isMatch) {
            throw new CustomError(orgAdminAPIResponse.auth.INCORRECT_PASSWORD, StatusCodes.BAD_REQUEST);
        }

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
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
        adminUser.orgDetails.logo = adminUser.orgDetails.logo ? `${baseUrl}${adminUser.orgDetails.logo}` : null;
        adminUser.orgDetails.brandingFile = adminUser.orgDetails.brandingFile ? `${baseUrl}${adminUser.orgDetails.brandingFile}` : null;

        return {
            data: {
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
    },

    async forgotPasswordRequest(req, res) {
        const { userEmail, userType = 'orgAdmin' } = req.body;
        let user = await OrgAdmin.findOne({
            where: { userEmail },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });

        if (!user) {
            throw new CustomError(orgAdminAPIResponse.auth.INCORRECT_EMAIL, StatusCodes.NOT_FOUND);
        }

        const OTP = process.env.EMAIL_IN_TEST_MODE == 'true' ? 1234 : UniqueOTP(4);
        const mail_html = await getMailTemplate('forgot-password-otp-send.ejs', {
            email: userEmail,
            OTP,
        });
        sendMail(userEmail, sendEmailSubject.FORGOT_PASSWORD, mail_html);

        let existingRequest = await VerifyCode.findOne({
            where: {
                userId: user.orgAdminId,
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
                userId: user.orgAdminId,
                userType: userType,
                verficationCd: OTP,
                resetCd: true
            });
        }

        const token = issueAccessToken({
            id: user.orgAdminId,
            userType: userType,
            loginType: "forgotPassword",
        });

        return { data: { user, token } };
    },

    async updatePassword(req, res) {
        const { orgAdminId } = req.loggedInUser;
        const { oldPassword, newPassword } = req.body;

        let adminUser = await OrgAdmin.findOne({
            where: { orgAdminId, isActive: true },
        });

        const isMatch = await verifyPassword(oldPassword, adminUser.password);
        if (!isMatch) {
            throw new CustomError(orgAdminAPIResponse.auth.INCORRECT_PASSWORD, StatusCodes.BAD_REQUEST);
        }

        let password = await hashPassword(newPassword);
        await OrgAdmin.update({
            password: password
        }, {
            where: { orgAdminId }
        });

        let token = issueAccessToken({
            id: adminUser.orgAdminId,
            loginType: "orgAdmin",
        });

        return { data: { user: adminUser, token } };
    },

    async verifyForgotPasswordOTP(req, res) {
        const { orgAdminId: id } = req.loggedInUser;
        const { otp: passwordResetOtp, userType = 'orgAdmin' } = req.body;
        let user = await OrgAdmin.findOne({
            where: { orgAdminId: id },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });

        const passwordResetRequestData = await VerifyCode.findOne({
            where: {
                userId: user.orgAdminId,
                userType: userType,
                verficationCd: passwordResetOtp,
                resetCd: true
            }
        });
        if (!passwordResetRequestData) {
            throw new CustomError(orgAdminAPIResponse.auth.INCORRECT_OTP, StatusCodes.NOT_FOUND);
        }

        await VerifyCode.update({
            cdVerified: true,
            verficationCd: null
        }, {
            where: {
                userId: user.orgAdminId,
                userType: userType,
                resetCd: true
            }
        });

        return { data: { user } }
    },

    async resetForgotPassword(req, res) {
        const { orgAdminId: id } = req.loggedInUser;
        const { password, userType = 'orgAdmin' } = req.body;
        let user = await OrgAdmin.findOne({
            where: { orgAdminId: id },
            attributes: { exclude: ['password', 'isActive', 'updatedAt'] }
        });

        const passwordResetRequestData = await VerifyCode.findOne({
            where: {
                userId: user.orgAdminId,
                userType: userType,
                resetCd: true
            }
        });

        if (!passwordResetRequestData || !passwordResetRequestData.cdVerified) {
            throw new CustomError(orgAdminAPIResponse.auth.DO_OTP_VERIFICATION, StatusCodes.BAD_REQUEST);
        }

        console.log('password', password)
        const generatedHashedPassword = await hashPassword(password);
        await OrgAdmin.update({
            password: generatedHashedPassword
        }, {
            where: { orgAdminId: id }
        });

        await VerifyCode.destroy({
            where: {
                userId: user.orgAdminId,
                userType: userType,
                resetCd: true
            }
        });
        return { data: { user } };

    },

    async getProfileDetails(req, res, type) {
        const { orgAdminId } = req.loggedInUser;
        let user = null;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            if (type === 'college') {
                user = await OrgAdmin.findOne({
                    where: { orgAdminId, isActive: true },
                    include: [
                        {
                            model: OrgDetail,
                            as: 'orgDetails',
                            include: [
                                {
                                    model: InstCollegeDepartment,
                                    as: 'collegePrograms'
                                },
                            ],
                        },
                    ],
                });

                user.orgDetails.totalAlumniCount1 = await db.InstCollegeUser.count({ where: { orgId: user.orgDetails.orgId } });
                user.orgDetails.totalAlumCount = await db.InstCollegeUser.count({ where: { orgId: user.orgDetails.orgId, userType: 'alum' } });
                user.orgDetails.totalStudCount = await db.InstCollegeUser.count({ where: { orgId: user.orgDetails.orgId, userType: 'student' } });
                user.orgDetails.totalFacultyCount = await db.InstCollegeUser.count({ where: { orgId: user.orgDetails.orgId, userType: 'faculty' } });
                user.orgDetails.programCount = await db.InstCollegeDepartment.count({ where: { orgId: user.orgDetails.orgId } });

            } else {
                user = await OrgAdmin.findOne({
                    where: { orgAdminId, isActive: true },
                    include: [
                        {
                            model: OrgDetail,
                            as: 'orgDetails',
                        }
                    ],
                });
                user.orgDetails.totalAlumniCount = await db.InstOrgUser.count({ where: { orgId: user.orgDetails.orgId } });
            }

            const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            user.orgDetails.logo = user.orgDetails.logo ? `${baseUrl}${user.orgDetails.logo}` : null;
            user.orgDetails.brandingFile = user.orgDetails.brandingFile ? `${baseUrl}${user.orgDetails.brandingFile}` : null;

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

            delete user.password;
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
                            where: { permissionFor: user.orgDetails.orgType },
                            attributes: ['permissionId', 'permissionName'],
                        })
                    },
                }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async editOrgProfile(req, res, next) {
        let { orgId } = req.loggedInUser;
        let payload = { ...req.body };

        let isCollegeExist = await OrgDetail.findByPk(orgId);
        payload.logo = await handleFileEdit(req, res, next, "logo", "collegeLogo", isCollegeExist.dataValues.logo);
        payload.brandingFile = await handleFileEdit(req, res, next, "brandingFile", "collegeBrandingFile", isCollegeExist.dataValues.brandingFile);

        payload.isCompletedProfile = true;
        payload.isActive = true;
        await OrgDetail.update(payload, {
            where: { orgId }
        });

        if (isCollegeExist.orgType == 'college') {
            await editCollegePrograms(orgId, payload.collegePrograms)
        }

        if (!isCollegeExist.isCompletedProfile) {
            const getAdminData = await AppAdmin.findAll({
                where: {
                    isActive: true,
                }
            });

            for (const admin of getAdminData) {
                await AdminNotification.create({
                    notificationType: 'completeOrgProfile',
                    notificationIdentifier: orgId,
                    orgAdminId: admin.appAdminId
                });
            }
        }

        const fetchUpdatedRecord = await OrgDetail.findByPk(orgId, {
            attributes: { exclude: ['password'] }
        });

        return { data: fetchUpdatedRecord.dataValues };

    },

    async getCollegeDashboardData(req, res) {
        const { orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const [
                collegeUsers,

                studentUserCount,
                studentPendingUserCount,
                studentAcceptedUserCount,
                studentRejectedUserCount,

                facultyUserCount,
                facultyPendingUserCount,
                facultyAcceptedUserCount,
                facultyRejectedUserCount,

                alumUserCount,
                alumPendingUserCount,
                alumAccpetedUserCount,
                alumRejectedUserCount,

                admins,
                degrees,
                departments,

                loungeCount
            ] = await Promise.all([
                db.InstCollegeUser.count({ where: { orgId } }),

                db.InstCollegeUser.count({ where: { orgId, userType: 'student' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'student', status: 'pending' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'student', status: 'accepted' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'student', status: 'rejected' } }),

                db.InstCollegeUser.count({ where: { orgId, userType: 'faculty' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'faculty', status: 'pending' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'faculty', status: 'accepted' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'faculty', status: 'rejected' } }),

                db.InstCollegeUser.count({ where: { orgId, userType: 'alum' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'alum', status: 'pending' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'alum', status: 'accepted' } }),
                db.InstCollegeUser.count({ where: { orgId, userType: 'alum', status: 'rejected' } }),

                OrgAdmin.count({ where: { orgId } }),
                db.InstCollegeDegree.count({ where: { orgId } }),
                db.InstCollegeDepartment.count({ where: { orgId } }),

                db.InstLounge.findAll({
                    attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('*')), 'count']],
                    where: { orgId },
                    group: ['status'],
                    raw: true
                })
            ]);

            return {
                data: {
                    collegeUsers,

                    studentUserCount,
                    studentPendingUserCount,
                    studentAcceptedUserCount,
                    studentRejectedUserCount,

                    facultyUserCount,
                    facultyPendingUserCount,
                    facultyAcceptedUserCount,
                    facultyRejectedUserCount,

                    alumUserCount,
                    alumPendingUserCount,
                    alumAccpetedUserCount,
                    alumRejectedUserCount,

                    admins,
                    degrees,
                    departments,

                    loungeCount,
                    totalLoungeCount: getTotalLoungeCount(loungeCount)
                }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getOrgDashboardData(req, res) {
        const { orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const [
                orgUser,
                pendingUserCount,
                rejectedUserCount,
                acceptedUserCount,
                admins,
                inactiveAdmins,
                chapters,
                loungeCount
            ] = await Promise.all([
                db.InstOrgUser.count({ where: { orgId } }),
                db.InstOrgUser.count({ where: { orgId, status: 'pending' } }),
                db.InstOrgUser.count({ where: { orgId, status: 'rejected' } }),
                db.InstOrgUser.count({ where: { orgId, status: 'accepted' } }),
                OrgAdmin.count({
                    where: {
                        orgId, isActive: true, roleId: { [Op.gt]: [0] }
                    }
                }),
                OrgAdmin.count({
                    where: {
                        orgId, isActive: false, roleId: { [Op.gt]: [0] }
                    }
                }),
                db.InstOrgChapter.count({ where: { orgId } }),
                db.InstLounge.findAll({
                    attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('*')), 'count']],
                    where: { orgId },
                    group: ['status'],
                    raw: true
                })
            ]);

            return {
                data: {
                    pendingUserCount,
                    rejectedUserCount,
                    acceptedUserCount,
                    orgUser,
                    admins,
                    inactiveAdmins,
                    chapters,
                    loungeCount,
                    totalLoungeCount: getTotalLoungeCount(loungeCount)
                }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    }

}

module.exports = orgAdminServices;

function getTotalLoungeCount(loungeCount) {
    return loungeCount.reduce((total, lounge) => total + lounge.count, 0);
}

const editCollegePrograms = async (orgId, updatedPrograms = []) => {
    try {
        const existingPrograms = await InstCollegeProgram.findAll({
            where: { collegeId: orgId },
            attributes: ['colgProgramId', 'programName', 'programCount'],
        });

        const existingProgramMap = new Map(
            existingPrograms.map((program) => [program.programName, program])
        );

        const programsToAdd = [];
        const programsToUpdate = [];
        const updatedProgramNames = new Set(updatedPrograms.map((p) => p.programName));

        for (const { programName, programCount, curriculum, department, degree } of updatedPrograms) {
            const existingProgram = existingProgramMap.get(programName);

            if (existingProgram) {
                if (
                    existingProgram.programCount !== programCount
                ) {
                    programsToUpdate.push({
                        colgProgramId: existingProgram.colgProgramId,
                        programCount,
                        programName,
                        collegeId: orgId,
                    });
                }
            } else {
                programsToAdd.push({
                    programName,
                    programCount,
                    collegeId: orgId,
                });
            }
        }

        const programsToDelete = existingPrograms
            .filter((program) => !updatedProgramNames.has(program.programName))
            .map((program) => program.colgProgramId);

        await Promise.all([
            programsToAdd.length > 0 ? InstCollegeProgram.bulkCreate(programsToAdd) : null,
            programsToUpdate.length > 0 &&
            InstCollegeProgram.bulkCreate(programsToUpdate, {
                updateOnDuplicate: ['programName'],
            }),
            programsToDelete.length > 0 &&
            InstCollegeProgram.destroy({
                where: { colgProgramId: programsToDelete },
            }),
        ]);

        return;
    } catch (error) {
        throw error;
    }
};


const handleFileEdit = async (req, res, next, fieldname, folderName, existingFile) => {
    const file = req.files?.find(file => file.fieldname === fieldname);
    if (file) {
        const fileName = await upload_file(req, res, next, fieldname, folderName);
        if (!fileName) throw new Error(`Please upload a valid ${fieldname}`);

        if (existingFile) await delete_file(existingFile);

        return `${folderName}/${fileName}`;
    }
    return existingFile;
};