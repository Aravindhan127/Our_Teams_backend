import {
    InstOrgUser,
    InstCollegeUser,
    UserAssociation,
    OrgDetail,
    InstCollegeDegree,
    InstCollegeDepartment,
    AppUser,
    InstUserEducation,
    InstFavouriteNews,
    InstNewsLetterComment,
    InstSaveNews,
    InstUserNotification,
    InstChat,
    InstOrgChapter,
    InstUserEmployment,
    VerifyCode,
    InstUserInvitation,
    AppUserTemp,
    InstUserConnection,
    InstAdminNotification,
    InstLoungeMedia,
    InstLounge
} from "../../models";
import { StatusCodes } from "http-status-codes";
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { Op, where } = require("sequelize");
const CustomError = require('../../utils/customError');
const { sendEmailSubject, uploadDir } = require('../../constant');
const { multiDBwithAssociation } = require('../../models/org/index');

const instUserServices = {
    async approvedRegisterRequest(req, res) {
        const { orgId, firstName, lastName, userEmail } = req.loggedInUser;
        const { userSeqId } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const orgDetailsData = await OrgDetail.findByPk(orgId);
            if (orgDetailsData.orgType === 'college') {
                const isRequestExist = await db.InstCollegeUser.findOne({
                    where: {
                        userSeqId,
                        orgId,
                    }
                });

                if (!isRequestExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                let isAppUserExist = await AppUser.findOne({ where: { personId: isRequestExist.personId } });
                if (!isAppUserExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                if (isRequestExist.dataValues.status === 'accepted')
                    throw new CustomError(orgAdminAPIResponse.instUser.REQUEST_ALREADY_ACCEPTED, StatusCodes.BAD_REQUEST);

                await db.InstCollegeUser.update({
                    status: 'accepted',
                    rejectReason: null
                }, {
                    where: { userSeqId }
                });

                await UserAssociation.update({
                    status: 'accepted',
                }, {
                    where: { orgId, personId: isRequestExist.personId }
                });

                const mail_html = await getMailTemplate('user-request-approval.ejs', {
                    userName: isAppUserExist.firstName + ' ' + isAppUserExist.lastName,
                    orgName: orgDetailsData.orgName,
                    adminEmail: orgDetailsData.orgEmail
                });
                sendMail(isAppUserExist.userEmail, sendEmailSubject.APPROVE_USER_REQUEST(orgDetailsData.orgName), mail_html);

            } else {
                const isRequestExist = await db.InstOrgUser.findOne({
                    where: {
                        userSeqId,
                        orgId,
                    }
                });
                if (!isRequestExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                let isAppUserExist = await AppUser.findOne({ where: { personId: isRequestExist.personId } });
                if (!isAppUserExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                if (isRequestExist.dataValues.status === 'accepted')
                    throw new CustomError(orgAdminAPIResponse.instUser.REQUEST_ALREADY_ACCEPTED, StatusCodes.BAD_REQUEST);

                await db.InstOrgUser.update({
                    status: 'accepted',
                    rejectReason: null
                }, {
                    where: { userSeqId }
                });

                await UserAssociation.update({
                    status: 'accepted',
                }, {
                    where: { orgId, personId: isRequestExist.personId }
                });

                const mail_html = await getMailTemplate('user-request-approval.ejs', {
                    userName: isAppUserExist.firstName + ' ' + isAppUserExist.lastName,
                    orgName: orgDetailsData.orgName,
                    adminEmail: orgDetailsData.orgEmail
                });
                sendMail(isAppUserExist.userEmail, sendEmailSubject.APPROVE_USER_REQUEST(orgDetailsData.orgName), mail_html);

            }

            return true;

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteUser(req, res) {
        const { personId } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            let userExist = await AppUser.findOne({ where: { personId: personId } });
            if (!userExist) {
                throw new CustomError(orgAdminAPIResponse.instUser.USER_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const instOrgUsers = await db.InstOrgUser.findAll({ where: { personId: personId } });
            const instCollegeUsers = await db.InstCollegeUser.findAll({ where: { personId: personId } });

            const allUserEntries = [...instOrgUsers, ...instCollegeUsers];

            for (const userEntry of allUserEntries) {
                const userSeqId = userEntry.userSeqId;

                await db.InstFavouriteNews.destroy({ where: { personId: userSeqId } });
                await db.InstNewsLetterComment.destroy({ where: { personId: userSeqId } });
                await db.InstSaveNews.destroy({ where: { personId: userSeqId } });

                await db.InstUserNotification.destroy({ where: { personId: userSeqId } });
                await db.InstUserEducation.destroy({ where: { personId: userSeqId } });
                await db.InstUserConnection.destroy({
                    where: {
                        [Op.or]: [
                            { connxPersonId: userSeqId },
                            { personId: userSeqId }
                        ]
                    }
                });

                await db.InstChat.destroy({
                    where: {
                        [Op.or]: [
                            { receiverId: userSeqId },
                            { senderId: userSeqId }
                        ]
                    }
                });

                await db.InstUserEmployment.destroy({ where: { personId: userSeqId } });
                const lounges = await db.InstLounge.findAll({
                    where: { personId: userSeqId },
                    attributes: ['loungeId']
                });

                const loungeIds = lounges.map(lounge => lounge.loungeId);
                if (loungeIds.length > 0) {
                    await db.InstLoungeMedia.destroy({ where: { loungeId: loungeIds } });
                    await db.InstLounge.destroy({ where: { personId: userSeqId } });
                }

                await db.InstAdminNotification.destroy({
                    where: {
                        [Op.or]: [
                            {
                                notificationIdentifier: loungeIds,
                                notificationType: { [Op.in]: ['loungeCreated', 'pollcreated'] }
                            },
                            {
                                notificationIdentifier: userSeqId,
                                notificationType: { [Op.in]: ['organisationUserRegister', 'collegeUserRegister'] }
                            }
                        ]
                    }
                });
            }

            await VerifyCode.destroy({ where: { userId: personId, userType: "userReg" } });

            await AppUserTemp.destroy({ where: { personId: personId } });
            await db.InstUserInvitation.destroy({ where: { personId: personId } });
            await UserAssociation.destroy({ where: { personId: personId } });

            await db.InstCollegeUser.destroy({ where: { personId: personId } });
            await db.InstOrgUser.destroy({ where: { personId: personId } });
            await AppUser.destroy({ where: { personId: personId } });

            return 'User deleted successfully';
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteUserProfile(req, res) {
        const { personId } = req.query;
        const { orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            let userExist = await AppUser.findOne({ where: { personId: personId } });
            const instOrgUsers = await db.InstOrgUser.findAll({ where: { personId: personId, orgId } });
            const instCollegeUsers = await db.InstCollegeUser.findAll({ where: { personId: personId, orgId } });

            const allUserEntries = [...instOrgUsers, ...instCollegeUsers];
            if (!allUserEntries.length) {
                throw new CustomError(orgAdminAPIResponse.instUser.USER_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            for (const userEntry of allUserEntries) {
                const userSeqId = userEntry.userSeqId;

                await db.InstFavouriteNews.destroy({ where: { personId: userSeqId } });
                await db.InstNewsLetterComment.destroy({ where: { personId: userSeqId } });
                await db.InstSaveNews.destroy({ where: { personId: userSeqId } });

                await db.InstUserNotification.destroy({ where: { personId: userSeqId } });
                await db.InstUserEducation.destroy({ where: { personId: userSeqId } });
                await db.InstUserConnection.destroy({
                    where: {
                        [Op.or]: [
                            { connxPersonId: userSeqId },
                            { personId: userSeqId }
                        ]
                    }
                });

                await db.InstChat.destroy({
                    where: {
                        [Op.or]: [
                            { receiverId: userSeqId },
                            { senderId: userSeqId }
                        ]
                    }
                });

                await db.InstUserEmployment.destroy({ where: { personId: userSeqId } });
                const lounges = await db.InstLounge.findAll({
                    where: { personId: userSeqId },
                    attributes: ['loungeId']
                });

                const loungeIds = lounges.map(lounge => lounge.loungeId);
                if (loungeIds.length > 0) {
                    await db.InstLoungeMedia.destroy({ where: { loungeId: loungeIds } });
                    await db.InstLounge.destroy({ where: { personId: userSeqId } });
                }

                await db.InstAdminNotification.destroy({
                    where: {
                        [Op.or]: [
                            {
                                notificationIdentifier: loungeIds,
                                notificationType: { [Op.in]: ['loungeCreated', 'pollcreated'] }
                            },
                            {
                                notificationIdentifier: userSeqId,
                                notificationType: { [Op.in]: ['organisationUserRegister', 'collegeUserRegister'] }
                            }
                        ]
                    }
                });
            }

            await db.InstUserInvitation.destroy({ where: { personId: personId, orgId } });
            await UserAssociation.destroy({ where: { personId: personId, orgId } });

            await db.InstCollegeUser.destroy({ where: { personId: personId, orgId } });
            await db.InstOrgUser.destroy({ where: { personId: personId, orgId } });

            return 'User deleted successfully';

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async rejectRegisterRequest(req, res) {
        const { orgId } = req.loggedInUser;
        const { userSeqId, rejectReason } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const orgDetailsData = await OrgDetail.findByPk(orgId);
            if (orgDetailsData.orgType === 'college') {
                const isRequestExist = await db.InstCollegeUser.findOne({
                    where: {
                        userSeqId,
                        orgId,
                    }
                });
                if (!isRequestExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                if (isRequestExist.dataValues.status === 'rejected')
                    throw new CustomError(orgAdminAPIResponse.instUser.REQUEST_ALREADY_REJECTED, StatusCodes.BAD_REQUEST);

                let isAppUserExist = await AppUser.findOne({ where: { personId: isRequestExist.personId } });
                if (!isAppUserExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                await db.InstCollegeUser.update({
                    status: 'rejected',
                    rejectReason
                }, {
                    where: { userSeqId }
                });

                await UserAssociation.update({
                    status: 'rejected',
                }, {
                    where: { orgId, personId: isRequestExist.personId }
                });

                const mail_html = await getMailTemplate('user-request-reject.ejs', {
                    userName: isRequestExist.firstName + ' ' + isRequestExist.lastName,
                    orgName: orgDetailsData.orgName,
                    rejectionNote: rejectReason
                });
                sendMail(isAppUserExist.userEmail, sendEmailSubject.REJECT_USER_REQUEST(orgDetailsData.orgName), mail_html);

            } else {
                const isRequestExist = await db.InstOrgUser.findOne({
                    where: {
                        userSeqId,
                        orgId,
                    }
                });
                if (!isRequestExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                if (isRequestExist.status === 'rejected')
                    throw new CustomError(orgAdminAPIResponse.instUser.REQUEST_ALREADY_REJECTED, StatusCodes.BAD_REQUEST);

                let isAppUserExist = await AppUser.findOne({ where: { personId: isRequestExist.personId } });
                if (!isAppUserExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                const mail_html = await getMailTemplate('user-request-reject.ejs', {
                    userName: isRequestExist.firstName + ' ' + isRequestExist.lastName,
                    orgName: orgDetailsData.orgName,
                    rejectionNote: rejectReason
                });
                sendMail(isAppUserExist.userEmail, sendEmailSubject.REJECT_USER_REQUEST(orgDetailsData.orgName), mail_html);

                await db.InstOrgUser.update({
                    status: 'rejected',
                    rejectReason
                }, {
                    where: { userSeqId }
                });

                await UserAssociation.update({
                    status: 'rejected',
                }, {
                    where: { orgId, personId: isRequestExist.personId }
                });
            }

            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    getAllInstUser: async (req, res) => {
        let { orgId } = req.loggedInUser;

        const { page = 1, limit = 10, search = "", status, userType, orgId: orgSeqId } = req.query;
        const offset = (page - 1) * limit;

        orgId = orgId || orgSeqId;
        const orgDetailsData = await OrgDetail.findByPk(orgId);

        if (!orgDetailsData) {
            throw new CustomError('Invalid orgId', StatusCodes.BAD_REQUEST);
        }

        const { db, sequelize } = await multiDBwithAssociation(orgDetailsData?.databaseName || process.env.DB_NAME, orgDetailsData);
        try {

            orgId = orgId || orgSeqId;

            let whereConditionsForUser = {};
            if (search) {
                whereConditionsForUser[Op.or] = [
                    {
                        '$appUser.firstName$': { [Op.like]: `%${search}%` },
                    },
                    {
                        '$appUser.lastName$': { [Op.like]: `%${search}%` },
                    },
                    {
                        '$appUser.userEmail$': { [Op.like]: `%${search}%` },
                    },
                ];
            }

            let { rows: appUsersData, count: totalAppUsersData } = await UserAssociation.findAndCountAll({
                where: { orgId },
                include: [{
                    model: AppUser, as: 'appUser',
                    required: true,
                    attributes: ["personId", "firstName", "lastName", "userEmail", "city", "state", "country"],
                    where: whereConditionsForUser,
                }]
            });

            let validAppUserIds = appUsersData.map(item => item.appUser.personId);
            let whereConditions = {
                ...(orgId && { orgId }),
                ...(status && { status }),
                ...(userType && { userType }),
                personId: {
                    [Op.in]: validAppUserIds
                }
            };

            let usersData = [];
            let totalUsers = 0;

            if (orgDetailsData.orgType === 'college') {
                const { rows, count } = await db.InstCollegeUser.findAndCountAll({
                    where: whereConditions,
                    include: [
                        // {
                        //     model: AppUser,
                        //     as: "appUser",
                        //     attributes: ["personId", "firstName", "lastName", "userEmail", "city", "state", "country"],
                        // },
                        {
                            model: db.InstCollegeDegree, as: "degree",
                            attributes: ["degreeId", "deptId", "degreeName"],
                        },
                        {
                            model: db.InstCollegeDepartment, as: "department",
                            attributes: ["deptId", "deptName"],
                        },
                    ],
                    limit: parseInt(limit),
                    offset: parseInt(offset),
                    order: [["userSeqId", "DESC"]],
                });
                usersData = rows;
                totalUsers = count;
            } else {
                const { rows, count } = await db.InstOrgUser.findAndCountAll({
                    where: whereConditions,
                    // include: [
                    //     {
                    //         model: AppUser, as: "appUser",
                    //         attributes: ["personId", "firstName", "lastName", "userEmail", "city", "state", "country"],
                    //     },
                    // ],
                    limit: parseInt(limit),
                    offset: parseInt(offset),
                    order: [["userSeqId", "DESC"]],
                });
                usersData = rows;
                totalUsers = count;
            }

            usersData = usersData.map((instUser) => {
                let user = instUser.toJSON();
                const fetchData = appUsersData.find(
                    item => item.personId === user.personId && item.orgId === user.orgId
                );

                return {
                    ...user,
                    appUser: fetchData ? fetchData.appUser : null,
                };
            });

            return {
                data: {
                    users: usersData,
                    totalUsers,
                    totalPages: Math.ceil(totalUsers / limit),
                    currentPage: Number(page),
                }
            };

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async activeDeactiveInstUser(req, res) {
        const { orgId } = req.loggedInUser;
        const { userSeqId } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const orgDetailsData = await OrgDetail.findByPk(orgId);
            let isActive = false;
            if (orgDetailsData.orgType === 'college') {
                const isRequestExist = await db.InstCollegeUser.findOne({ where: { userSeqId, orgId } });
                if (!isRequestExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                await db.InstCollegeUser.update({
                    isActive: !isRequestExist.isActive
                }, {
                    where: { userSeqId }
                });

                await UserAssociation.update({
                    isActive: !isRequestExist.isActive
                }, {
                    where: { orgId, personId: isRequestExist.personId }
                });
                isActive = !isRequestExist.isActive;
            } else {
                const isRequestExist = await db.InstOrgUser.findOne({
                    where: { userSeqId, orgId, }
                });
                if (!isRequestExist)
                    throw new CustomError(orgAdminAPIResponse.instUser.INVALID_USER_SEQ_ID, StatusCodes.BAD_REQUEST);

                await db.InstOrgUser.update({
                    isActive: !isRequestExist.isActive
                }, {
                    where: { userSeqId }
                });

                await UserAssociation.update({
                    isActive: !isRequestExist.isActive
                }, {
                    where: { orgId, personId: isRequestExist.personId }
                });
                isActive = !isRequestExist.isActive;

            }

            return { isActive };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getUserDetails(req, res) {
        const orgId = req.loggedInUser.orgId || req.query.orgId;
        const { userSeqId } = req.query;

        const orgDetailsData = await OrgDetail.findByPk(orgId);
        if (!orgDetailsData) {
            throw new CustomError('Invalid orgId', StatusCodes.BAD_REQUEST);
        }

        const { db, sequelize } = await multiDBwithAssociation(orgDetailsData?.databaseName || process.env.DB_NAME, orgDetailsData);
        try {
            const org = await OrgDetail.findOne({
                where: { orgId, isApproved: true, isActive: true }
            });

            if (!org) {
                return { data: null };
            }

            const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
            let userData;

            const commonIncludes = [
                // { model: AppUser, as: 'appUser' },
                { model: db.InstOrgChapter, as: 'chapterData' }
            ];

            if (org.orgType === 'college') {
                userData = await db.InstCollegeUser.findOne({
                    where: { userSeqId, orgId },
                    include: [
                        ...commonIncludes,
                        { model: db.InstCollegeDegree, as: 'degree', attributes: ['degreeId', 'degreeName'] },
                        { model: db.InstCollegeDepartment, as: 'department', attributes: ['deptId', 'deptName'] }
                    ]
                });

                if (userData) {
                    userData = userData.toJSON();
                    userData.profileUrl = userData.profileUrl ? `${baseUrl}/${userData.profileUrl}` : null;

                    const [educations, employments] = await Promise.all([
                        db.InstUserEducation.findAll({ where: { personId: userData.userSeqId }, raw: true }),
                        db.InstUserEmployment.findAll({ where: { personId: userData.userSeqId }, raw: true })
                    ]);

                    userData.educations = educations;
                    userData.employments = employments;
                }
            } else {
                userData = await db.InstOrgUser.findOne({
                    where: { userSeqId, orgId },
                    include: commonIncludes
                });

                if (userData) {
                    userData = userData.toJSON();
                    userData.profileUrl = userData.profileUrl ? `${baseUrl}/${userData.profileUrl}` : null;
                }
            }

            userData.appUser = await AppUser.findOne({ where: { personId: userData.personId } });
            return { data: { userData } };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    }
}

module.exports = instUserServices;
