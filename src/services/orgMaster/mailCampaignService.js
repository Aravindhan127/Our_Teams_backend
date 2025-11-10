import {
    OrgDetail,
    AppUser,
} from "../../models";
const { Op, where } = require("sequelize");
const { pushNotifications } = require('../../helpers/push-notification');
const CustomError = require('../../utils/customError');
const { issueAccessToken } = require("../../utils/jwtToken");

const mailCampaignService = {

    async getSenderData(req, res) {
        const { orgId } = req.loggedInUser;
        let {
            userType = 'all',
            search,
            deptId,
            passoutYear,
            degreeId,
            page = 1,
            limit = 10,
            campaignId,
            type = "pagination"
        } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getCampaignData = campaignId ? await db.InstMailCampaign.findOne({ where: { campaignId: campaignId } }) : null;
            let selectedUserIds = [];
            if (getCampaignData) {
                degreeId = getCampaignData.degreeId;
                deptId = getCampaignData.deptId;
                passoutYear = getCampaignData.passoutYear;
                selectedUserIds = getCampaignData.selectedUserIds;
                userType = getCampaignData.userType;
            }

            try {
                selectedUserIds = selectedUserIds.split(',');
            } catch {
                selectedUserIds = [];
            }

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, isApproved: true }
            });

            if (!organisationExist) {
                throw new CustomError("Organization not found or not approved", StatusCodes.BAD_REQUEST);
            }

            const isPagination = type === "pagination";
            const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
            const queryLimit = isPagination ? parseInt(limit) : undefined;

            const isCollege = organisationExist.orgType === 'college';
            const UserModel = isCollege ? db.InstCollegeUser : db.InstOrgUser;

            const userAttributes = ['userSeqId', 'firstName', 'lastName', 'personId'];
            if (isCollege) {
                userAttributes.push('userType');
                userAttributes.push('passoutYear');
            }

            let personIdList = [];
            if (search) {
                const appUsers = await AppUser.findAll({
                    where: {
                        [Op.or]: [
                            { userEmail: { [Op.like]: `%${search}%` } },
                        ]
                    },
                    attributes: ['personId']
                });
                personIdList = appUsers.map(u => u.personId);
            }

            const whereClause = {
                orgId,
                status: 'accepted',
                ...(getCampaignData?.campaignType == "mailCampaign" && { isMailAllowed: true }),
                ...((userType !== 'all' && userType !== 'selected') && { userType }),
                ...(selectedUserIds.length && { userSeqId: { [Op.in]: selectedUserIds } }),
                ...(deptId && organisationExist.orgType === 'college' && { deptId }),
                ...(degreeId && organisationExist.orgType === 'college' && { degreeId }),
                ...(passoutYear && organisationExist.orgType === 'college' && { passoutYear }),
                ...(search && {
                    [Op.or]: [
                        { firstName: { [Op.like]: `%${search}%` } },
                        { lastName: { [Op.like]: `%${search}%` } },
                        ...(personIdList.length > 0 ? [{ personId: personIdList }] : [])
                    ]
                })
            };

            let userData = await UserModel.findAll({
                where: whereClause,
                attributes: userAttributes,
                // include: [{
                //     model: AppUser,
                //     as: "appUser",
                //     attributes: ['userEmail'],
                //     ...(emailSearch && { where: emailSearch })
                // }],
                ...(isPagination && { limit: queryLimit, offset }),
                ...(organisationExist.orgType === 'college' && {
                    include: [
                        {
                            model: db.InstCollegeDegree,
                            as: 'degree',
                            attributes: ['degreeId', 'degreeName']
                        },
                        {
                            model: db.InstCollegeDepartment,
                            as: 'department',
                            attributes: ['deptId', 'deptName']
                        }
                    ]
                })
            });

            userData = await Promise.all(userData.map(async userData => {
                const user = userData.toJSON();
                const personId = user.personId || user.personId;
                let appUser = personId
                    ? await AppUser.findOne({
                        where: { personId },
                        attributes: ['personId', 'firstName', 'lastName', 'userEmail'],
                    })
                    : null;

                return { ...user, appUser };
            }));

            return {
                data: userData
            };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async sendMailToUsers(req, res) {
        const { orgId, orgAdminId } = req.loggedInUser;
        const { userSeqIds,
            subject,
            content,
            listType = 'selected',
            notificationType = "mailCampaign",
            deptId,
            passoutYear,
            degreeId
        } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let senderList = [];
            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError("Organization not found or not approved", StatusCodes.BAD_REQUEST);
            }

            let userModel = organisationExist.orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser;
            let whereConditions = {
                orgId,
                status: "accepted",
                ...(notificationType === 'mailCampaign' && { isMailAllowed: true }),
                ...(deptId && organisationExist.orgType === 'college' && { deptId }),
                ...(degreeId && organisationExist.orgType === 'college' && { degreeId }),
                ...(passoutYear && organisationExist.orgType === 'college' && { passoutYear }),
                ...(listType === 'selected' && {
                    userSeqId: {
                        [Op.in]: userSeqIds
                    }
                }),
                ...(listType && listType !== 'selected' && listType !== 'all' && {
                    userType: listType
                })
            };

            let senderData = organisationExist.orgType === 'college' ? await db.InstCollegeUser.findAll({
                where: whereConditions
            }) : await db.InstOrgUser.findAll({
                where: whereConditions
            });

            if (senderData.length <= 0) {
                throw new CustomError("No We couldn’t find any users with those settings. Change the filter and try again.", StatusCodes.BAD_REQUEST);
            }

            senderData = await Promise.all(senderData.map(async userData => {
                const user = userData.toJSON();
                const personId = user.personId || user.personId;
                let appUser = personId
                    ? await AppUser.findOne({
                        where: { personId },
                        attributes: ['personId', 'userEmail'],
                    })
                    : null;

                return { ...user, appUser: appUser };
            }));

            let userSeqIdsData = senderData.map(user => (user.userSeqId));
            senderList = senderData.map(user => ({
                userSeqId: user.userSeqId,
                personId: user.personId,
                userEmail: user.appUser?.userEmail || null
            })).filter(user => user.userEmail);

            const validUsers = [];
            for (const { userSeqId, userEmail, personId } of senderList) {
                validUsers.push({ userEmail, userSeqId, personId });
            }

            let compaignData = await db.InstMailCampaign.create({
                orgId,
                orgAdminId,
                subject: subject,
                content: content,
                degreeId,
                deptId,
                userType: listType,
                passoutYear,
                campaignType: notificationType,
                selectedUserIds: userSeqIdsData ? userSeqIdsData.join(',') : null
            });

            if (notificationType === 'mailCampaign') {

                // const emailList = validUsers.map(user => user.userEmail);

                // const mail_html = await getMailTemplate('mail-template.ejs', {
                //     contentFromCkeditor: content,
                // });
                // emailList.length && sendMail(emailList, subject, mail_html);
                for (const user of validUsers) {
                    const token = issueAccessToken({
                        orgId: orgId,
                        userId: user.personId,
                        userType: "orgUser",
                    });
                    let mail_html = await getMailTemplate('mail-template.ejs', {
                        contentFromCkeditor: content,
                        orgName: organisationExist.orgName,
                        unsubcribeUrl: process.env.BASE_URL + 'public/api/v1/unsubscribe-email/' + token,
                        userEmail: user.userEmail
                    });
                    sendMail(user.userEmail, subject, mail_html);
                }

            } else if (notificationType === 'inApp') {

                const notifications = validUsers.map(user => ({
                    orgId: orgId,
                    notificationType: 'generalNotificationSendByAdmin',
                    notificationIdentifier: compaignData.campaignId,
                    personId: user.userSeqId,
                    senderId: orgAdminId
                }));

                await db.InstUserNotification.bulkCreate(notifications);

            } else if (notificationType === 'pushNotification') {
                let userSeqIds = validUsers.map(user => user.userSeqId);
                let userdeviceTokens = await db.InstUserDeviceToken.findAll({
                    where: {
                        personId: {
                            [Op.in]: userSeqIds
                        }
                    }
                });

                if (userdeviceTokens.length) {
                    let deviceTokens = userdeviceTokens.map(user => user.deviceToken);
                    await pushNotifications(deviceTokens, subject, content, { campaignId: compaignData.campaignId });
                }
            }

            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getCampaigns(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", type = "pagination", campaignType = 'all' } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const isPagination = type === "pagination";
            const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
            const queryLimit = isPagination ? parseInt(limit) : undefined;

            const searchCondition = {
                ...(search && {
                    subject: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                ...(campaignType !== 'all' && { campaignType }),
                orgId: orgId,
            };

            const { rows: campaignList, count: total } = await db.InstMailCampaign.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                order: [['campaignId', 'DESC']],
                offset,
            });

            return {
                data: queryLimit ? {
                    campaignList: campaignList,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    campaignList: campaignList,
                    total
                }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    }

}

module.exports = mailCampaignService;