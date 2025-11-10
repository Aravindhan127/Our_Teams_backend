import {
    AppUser,
    OrgDetail,
    OrgAdmin,
} from "../../models";
const CustomError = require('../../utils/customError');
const { uploadDir } = require('../../constant');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");

const notificationServices = {
    async getNotifications(req, res, next) {
        const { personId, orgId } = req.loggedInUser;
        let { page = 1, limit = 10, listType = 'all' } = req.query;
        page = Number(page);
        limit = Number(limit);
        const offset = (page - 1) * limit;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData =
                (await db.InstOrgUser.findOne({ where: { personId, orgId } })) ||
                (await db.InstCollegeUser.findOne({ where: { personId, orgId } }));

            let orgDetails = await OrgDetail.findOne({ where: { orgId } });

            let orgListType = orgDetails.orgType;
            const { rows: notificationList, count: total } = await db.InstUserNotification.findAndCountAll({
                where: {
                    personId: getInstOrgUserData.userSeqId,
                    orgId,
                    ...(listType === 'unread' && { isRead: false })
                },
                limit: limit,
                offset,
                order: [['notificationId', 'DESC']],
                distinct: true,
                include: [{
                    model: orgDetails.orgType == 'college' ? db.InstCollegeUser : db.InstOrgUser,
                    as: orgDetails.orgType == 'college' ? 'collegeUser' : 'orgUser',
                    attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId'],
                }]
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            const basePath1 = `${process.env.BASE_URL}`;
            const notificationsList = [];

            for (let notification of notificationList) {
                notification.userData = orgListType === 'college' ? notification.collegeUser : notification.orgUser;

                let formattedUser = null;
                let userKey = orgListType === 'college' ? 'collegeUser' : 'orgUser';
                let userData = notification?.[userKey];

                if (userData) {
                    const appUser = await AppUser.findOne({
                        where: { personId: userData.personId },
                        attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl'],
                        raw: true
                    });

                    formattedUser = {
                        ...userData.dataValues,
                        profileUrl: userData.profileUrl ? `${basePath}${userData.profileUrl}` : null,
                        appUser
                    };
                }

                notification = {
                    ...notification.toJSON?.() ?? notification,
                    collegeUser: orgListType === 'college' ? formattedUser : null,
                    orgUser: orgListType === 'college' ? null : formattedUser
                };

                if (notification.notificationType === 'loungeCommentAdded') {
                    let commmentsData = await db.InstLoungeComment.findOne({
                        where: { longueCommentId: notification.notificationIdentifier },
                        include: [{
                            model: db.InstLounge, as: 'lounge',
                            attributes: ['loungeId', 'longueType'],
                            required: true,
                            where: { orgId: orgId },
                            include: [
                                {
                                    model: db.InstLoungeMedia,
                                    as: "media",
                                    required: false,
                                    attributes: ["loungeMediaId", "mediaPath", "mediaSize"],
                                }
                            ]
                        }]
                    });

                    if (!commmentsData) return;

                    commmentsData = commmentsData.toJSON();
                    commmentsData.lounge.media = commmentsData?.lounge && commmentsData?.lounge.media?.map(item => ({
                        mediaId: item.loungeMediaId,
                        mediaPath: item.mediaPath ? `${basePath1}${item.mediaPath}` : null,
                        mediaSize: item.mediaSize
                    })) || [];

                    notificationsList.push({
                        ...notification,
                        notificationData: commmentsData,
                    });
                } else if (
                    notification.notificationType == 'loungeApprovedByAdmin' ||
                    notification.notificationType == 'loungeRejectedByAdmin'
                ) {
                    let longueData = await db.InstLounge.findOne({
                        where: {
                            loungeId: notification.notificationIdentifier,
                            orgId: orgId
                        },
                        include: [
                            {
                                model: db.InstLoungeMedia,
                                as: "media",
                                required: false,
                                attributes: ["loungeMediaId", "mediaPath", "mediaSize"],
                            }
                        ]
                    });

                    if (!longueData) return;

                    longueData = longueData.toJSON();
                    longueData.media = longueData.media?.map(item => ({
                        mediaId: item.loungeMediaId,
                        mediaPath: item.mediaPath ? `${basePath1}${item.mediaPath}` : null,
                        mediaSize: item.mediaSize
                    })) || [];

                    notificationsList.push({
                        ...notification,
                        notificationData: longueData,
                    });

                } else if (notification.notificationType == 'followLounge') {

                    const isCollege = orgListType === 'college';
                    const userKey = isCollege ? 'collegeUser' : 'orgUser';
                    const model = isCollege ? db.InstCollegeUser : db.InstOrgUser;

                    const followedLoungeData = await db.InstFollowLounge.findOne({
                        where: { longueFollowId: notification.notificationIdentifier },
                        include: [{
                            model,
                            as: userKey,
                            attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId']
                        }]
                    });

                    let formattedUser = null;
                    const userData = followedLoungeData?.[userKey];

                    if (userData) {
                        const appUser = await AppUser.findOne({
                            where: { personId: userData.personId },
                            attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl'],
                            raw: true
                        });

                        formattedUser = {
                            ...userData,
                            profileUrl: userData.profileUrl ? `${basePath}${userData.profileUrl}` : null,
                            appUser
                        };
                    }

                    notificationsList.push({
                        ...notification,
                        notificationData: {
                            ...(followedLoungeData?.toJSON?.() ?? followedLoungeData ?? {}),
                            collegeUser: isCollege ? formattedUser : null,
                            orgUser: isCollege ? null : formattedUser
                        }
                    });

                } else if (notification.notificationType == 'loungeAddedToFavList') {
                    const isCollege = orgListType === 'college';
                    const userKey = isCollege ? 'collegeUser' : 'orgUser';
                    const model = isCollege ? db.InstCollegeUser : db.InstOrgUser;

                    const favouriteLoungeData = await db.InstFavouriteLounge.findOne({
                        where: { favoriteLoungeId: notification.notificationIdentifier },
                        include: [
                            { model: db.InstLounge, as: 'lounge' },
                            { model, as: userKey, attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId'] }
                        ]
                    });

                    if (favouriteLoungeData) {
                        const rawFav = favouriteLoungeData.toJSON?.() ?? favouriteLoungeData;

                        if (!rawFav.isAddedByAdmin) {
                            const userData = rawFav[userKey];

                            if (userData) {
                                const appUser = await AppUser.findOne({
                                    where: { personId: userData.personId },
                                    attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl'],
                                    raw: true
                                });

                                rawFav[userKey] = {
                                    ...userData,
                                    profileUrl: userData.profileUrl ? `${basePath}${userData.profileUrl}` : null,
                                    appUser
                                };
                            }
                        } else {
                            rawFav.collegeUser = null;
                            rawFav.orgUser = null;
                        }

                        notificationsList.push({
                            ...notification,
                            notificationData: rawFav,
                        });
                    }
                } else if (notification.notificationType == 'generalNotificationSendByAdmin') {
                    let compaignData = await db.InstMailCampaign.findOne({
                        where: { campaignId: notification.notificationIdentifier },
                        // include: [{
                        //     model: OrgAdmin,
                        //     as: 'adminData',
                        //     attributes: ["firstName", "lastName", "userEmail"]
                        // }]
                    });

                    let adminData = null;
                    if (compaignData?.orgAdminId) {
                        adminData = await OrgAdmin.findOne({
                            where: { orgAdminId: compaignData.orgAdminId },
                            attributes: ["firstName", "lastName", "userEmail"]
                        });
                    }

                    if (compaignData && adminData) {
                        compaignData = compaignData.toJSON();
                        compaignData.adminData = adminData;
                    }

                    notification.collegeUser = null;
                    notification.orgUser = null;
                    notificationsList.push({
                        ...notification,
                        notificationData: compaignData || null,
                    });
                } else if (notification.notificationType === 'recievedMessage') {

                    let chatData = await db.InstChat.findOne({
                        where: { msgId: notification.notificationIdentifier }
                    });

                    notificationsList.push({
                        ...notification,
                        notificationData: chatData || null,
                    });
                } else if (
                    notification.notificationType === 'newNetworkConnectionRequest'
                    || notification.notificationType === 'acceptNetworkConnectionRequest'
                ) {
                    const connectionRequest = await db.InstUserConnection.findOne({
                        where: {
                            seqId: notification.notificationIdentifier
                        }
                    });

                    let isReceivedNotification = connectionRequest && connectionRequest.personId === getInstOrgUserData.userSeqId ? false : true;
                    notificationsList.push({
                        ...notification,
                        isReceivedNotification,
                        notificationData: connectionRequest || null,
                    });
                }

            }

            const notificationIds = notificationList.map(notification => notification.notificationId);
            await db.InstUserNotification.update(
                { isRead: true },
                { where: { notificationId: notificationIds, isRead: false } }
            );

            return {
                data: {
                    notificationsList,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                },
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async getUnreadNotificationsCount(req, res) {
        const { personId, orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData =
                (await db.InstOrgUser.findOne({ where: { personId, orgId } })) ||
                (await db.InstCollegeUser.findOne({ where: { personId, orgId } }));

            const unreadCount = await db.InstUserNotification.count({
                where: { personId: getInstOrgUserData.userSeqId, isRead: false }
            });

            return {
                unreadCount
            }
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async markAsReadAllNotification(req, res) {
        const { personId, orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData =
                (await db.InstOrgUser.findOne({ where: { personId, orgId } })) ||
                (await db.InstCollegeUser.findOne({ where: { personId, orgId } }));

            await db.InstUserNotification.update({ isRead: true }, {
                where: {
                    personId: getInstOrgUserData.userSeqId,
                    isRead: false,
                    orgId
                }
            });

            return;
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async deleteNotifications(req, res) {
        const { personId, orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData =
                (await db.InstOrgUser.findOne({ where: { personId, orgId } })) ||
                (await db.InstCollegeUser.findOne({ where: { personId, orgId } }));

            let { notificationIds = [], actionType = 'selectedDelete' } = req.body;

            notificationIds = typeof notificationIds == 'string' ? JSON.parse(notificationIds) : notificationIds;
            let whereCondition = {
                personId: getInstOrgUserData.userSeqId, orgId
            };

            if (actionType === 'selectedDelete') {
                if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
                    throw new CustomError(orgAdminAPIResponse.NOTIFICATION_IDS_NOT_MATCHED, StatusCodes.BAD_REQUEST);
                }

                whereCondition.notificationId = notificationIds;
            } else if (actionType !== 'allDelete') {
                throw new CustomError(orgAdminAPIResponse.INVALID_NOTIFICATION_ACTION_TYPE, StatusCodes.BAD_REQUEST);
            }

            const deletedCount = await db.InstUserNotification.destroy({
                where: whereCondition
            });

            return {
                message: actionType === 'allDelete'
                    ? orgAdminAPIResponse.ALL_NOTIFICATION_DELETE
                    : orgAdminAPIResponse.SELECTED_NOTIFICATION_DELETE,
                deletedCount
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async updateNotificationSettings(req, res) {
        const { personId, orgId, orgType } = req.loggedInUser;
        const notificationData = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const userModel = orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser;

            const [updatedCount] = await userModel.update(
                { ...notificationData },
                { where: { orgId, personId } }
            );

            return;

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    }

};

module.exports = notificationServices;
