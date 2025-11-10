
import {
    AppUser,
} from "../../models";
const { Op } = require('sequelize');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const CustomError = require('../../utils/customError');

const notificationServices = {
    async getNotifications(req, res) {
        const { orgId, orgType, orgAdminId } = req.loggedInUser;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const notifications = await db.InstAdminNotification.findAndCountAll({
                where: {
                    orgAdminId,
                    [Op.or]: [{ orgId }, { isGeneralNotification: true }]
                },
                limit: parseInt(limit),
                offset: parseInt(offset),
                order: [['notificationId', 'DESC']],
            });

            const notificationIds = [];
            const enrichedNotifications = await Promise.all(
                notifications.rows.map(async (notification) => {
                    notificationIds.push(notification.notificationId);
                    const notifType = notification.notificationType;
                    const identifier = notification.notificationIdentifier;

                    const getAppUser = async (personId) => {
                        return personId
                            ? await AppUser.findOne({
                                where: { personId },
                                attributes: ['personId', 'firstName', 'lastName'],
                            })
                            : null;
                    };

                    if (notifType === 'collegeUserRegister' || notifType === 'rejectedProfileUpdate') {
                        const userData = await db.InstCollegeUser.findOne({ where: { userSeqId: identifier } });
                        if (!userData) return notification.toJSON();
                        const appUser = await getAppUser(userData.personId);

                        return {
                            ...notification.toJSON(),
                            userData: {
                                ...userData.dataValues,
                                appUser
                            }
                        };

                    } else if (notifType === 'organisationUserRegister' || notifType === 'rejectedProfileUpdate') {
                        const userData = await db.InstOrgUser.findOne({ where: { userSeqId: identifier } });
                        if (!userData) return notification.toJSON();
                        const appUser = await getAppUser(userData.personId);

                        return {
                            ...notification.toJSON(),
                            userData: {
                                ...userData.dataValues,
                                appUser
                            }
                        };

                    } else if (['loungeCreated', 'pollcreated', 'closedLounge'].includes(notifType)) {
                        const loungeData = await db.InstLounge.findOne({
                            where: { loungeId: identifier },
                            include: [
                                {
                                    model: db.InstLoungeMedia,
                                    as: 'media',
                                    required: false,
                                    attributes: ['loungeId', 'mediaPath', 'mediaSize']
                                },
                                {
                                    model: orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser,
                                    as: orgType === 'college' ? 'collegeUser' : 'orgUser',
                                    attributes: ['userSeqId', 'profileUrl', 'orgId', 'personId']
                                }
                            ]
                        });

                        const user = orgType === 'college' ? loungeData?.collegeUser : loungeData?.orgUser;
                        const appUser = await getAppUser(user?.personId);

                        return {
                            ...notification.toJSON(),
                            notificationData: {
                                ...(loungeData?.toJSON?.() ?? loungeData ?? {}),
                                collegeUser: loungeData?.collegeUser ? { ...loungeData.collegeUser.dataValues, appUser } : null,
                                orgUser: loungeData?.orgUser ? { ...loungeData.orgUser.dataValues, appUser } : null
                            }
                        };

                    } else if (notifType === 'followLounge') {
                        const followedData = await db.InstFollowLounge.findOne({
                            where: { longueFollowId: identifier },
                            include: [
                                {
                                    model: orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser,
                                    as: orgType === 'college' ? 'collegeUser' : 'orgUser',
                                    attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId']
                                }
                            ]
                        });

                        const user = orgType === 'college' ? followedData?.collegeUser : followedData?.orgUser;
                        const appUser = await getAppUser(user?.personId);

                        return {
                            ...notification.toJSON(),
                            notificationData: {
                                ...(followedData?.toJSON?.() ?? followedData ?? {}),
                                collegeUser: followedData?.collegeUser ? { ...followedData.collegeUser.dataValues, appUser } : null,
                                orgUser: followedData?.orgUser ? { ...followedData.orgUser.dataValues, appUser } : null
                            }
                        };

                    } else if (notifType === 'addedCommentInYourLounge') {
                        const commentData = await db.InstLoungeComment.findOne({
                            where: { longueCommentId: identifier },
                            include: [
                                { model: db.InstLounge, as: 'lounge' },
                                {
                                    model: orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser,
                                    as: orgType === 'college' ? 'collegeUser' : 'orgUser',
                                    attributes: ['userSeqId', 'profileUrl', 'orgId', 'personId']
                                }
                            ]
                        });

                        const user = orgType === 'college' ? commentData?.collegeUser : commentData?.orgUser;
                        const appUser = await getAppUser(user?.personId);

                        return {
                            ...notification.toJSON(),
                            notificationData: {
                                ...(commentData?.toJSON?.() ?? commentData ?? {}),
                                collegeUser: commentData?.collegeUser ? { ...commentData.collegeUser.dataValues, appUser } : null,
                                orgUser: commentData?.orgUser ? { ...commentData.orgUser.dataValues, appUser } : null
                            }
                        };

                    } else if (notifType === 'eventBookByUser') {
                        const orderData = await db.InstEventOrderHistory.findOne({
                            where: { eventOrderId: identifier },
                            include: [{ model: db.InstOrgEvent, as: 'event' }]
                        });

                        return {
                            ...notification.toJSON(),
                            notificationData: orderData
                        };

                    } else if (notifType === 'loungeAddedToFavList') {
                        const favData = await db.InstFavouriteLounge.findOne({
                            where: { favoriteLoungeId: identifier },
                            include: [
                                { model: db.InstLounge, as: 'lounge' },
                                {
                                    model: orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser,
                                    as: orgType === 'college' ? 'collegeUser' : 'orgUser',
                                    attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId']
                                }
                            ]
                        });

                        const user = orgType === 'college' ? favData?.collegeUser : favData?.orgUser;
                        const appUser = await getAppUser(user?.personId);

                        return {
                            ...notification.toJSON(),
                            notificationData: {
                                ...(favData?.toJSON?.() ?? favData ?? {}),
                                collegeUser: favData?.collegeUser ? { ...favData.collegeUser.dataValues, appUser } : null,
                                orgUser: favData?.orgUser ? { ...favData.orgUser.dataValues, appUser } : null
                            }
                        };
                    }

                    return notification.toJSON();
                })
            );

            // Mark notifications as read
            if (notificationIds.length > 0) {
                await db.InstAdminNotification.update(
                    { isRead: true },
                    { where: { notificationId: notificationIds } }
                );
            }

            return {
                total: notifications.count,
                page: parseInt(page),
                limit: parseInt(limit),
                data: enrichedNotifications
            };

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || 500);
        } finally {
            // await sequelize.close();
        }
    },

    async markAsReadAllNotification(req, res) {
        const { orgId, orgAdminId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            await db.InstAdminNotification.update({ isRead: true }, {
                where: {
                    orgAdminId,
                    [Op.or]: [
                        { orgId },
                        { isGeneralNotification: true }
                    ]
                }
            });

            return;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getUnreadNotificationCount(req, res) {
        const { orgId, orgAdminId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            let unreadNotificationCount = await db.InstAdminNotification.count({
                where: {
                    [Op.or]: [
                        { orgId },
                        { isGeneralNotification: true }
                    ],
                    orgAdminId,
                    isRead: false
                }
            });

            return { unreadNotificationCount };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async deleteNotifications(req, res) {
        const { orgId, orgAdminId } = req.loggedInUser;
        let { notificationIds = [], actionType = 'selectedDelete' } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            notificationIds = typeof notificationIds == 'string' ? JSON.parse(notificationIds) : notificationIds;
            let whereCondition = {
                [Op.or]: [
                    { orgId },
                    { isGeneralNotification: true }
                ],
                orgAdminId
            };

            if (actionType === 'selectedDelete') {
                if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
                    throw new CustomError(orgAdminAPIResponse.NOTIFICATION_IDS_NOT_MATCHED, StatusCodes.BAD_REQUEST);
                }

                whereCondition.notificationId = notificationIds;
            } else if (actionType !== 'allDelete') {
                throw new CustomError(orgAdminAPIResponse.INVALID_NOTIFICATION_ACTION_TYPE, StatusCodes.BAD_REQUEST);
            }

            const deletedCount = await db.InstAdminNotification.destroy({
                where: whereCondition
            });

            return {
                message: actionType === 'allDelete'
                    ? orgAdminAPIResponse.ALL_NOTIFICATION_DELETE
                    : orgAdminAPIResponse.SELECTED_NOTIFICATION_DELETE,
                deletedCount
            };

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    }

}

module.exports = notificationServices;