const { userApiResponses } = require('../../constant/userApiResponses');
const {
    OrgDetail,
    AppUser,
    OrgAdmin
} = require('../../models');
import { sendOrgAdminNotification } from '../../helpers/admin-service';
const CustomError = require('../../utils/customError');
const { StatusCodes } = require('http-status-codes');
const { uploadDir } = require('../../constant');
const { Op, or, where } = require('sequelize');
const { sequelize } = require('../../models');

const instLoungeServices = {

    async getPublishedLoungeList(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "" } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        const basePath = `${process.env.BASE_URL}`;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const searchCondition = {
                ...(search && {
                    title: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                orgId,
                ...(getInstOrgUserData && { personId: getInstOrgUserData.userSeqId }),
                status: {
                    [Op.in]: ['approved', 'closed']
                },
            };

            const { rows: loungeList, count: total } = await db.InstLounge.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
                order: [['loungeId', 'DESC']],
                distinct: true,
                include: [{
                    model: db.InstLoungeMedia,
                    as: 'media',
                    required: false,
                    attributes: ['loungeMediaId', 'mediaPath', 'mediaSize']
                },
                {
                    model: db.InstPollOption,
                    as: 'options',
                    required: false,
                    attributes: ['pollOptionId', 'optionTag', 'votesCount']
                }]
            });

            const loungeIds = loungeList.map(item => item.loungeId);
            const allPollOptions = await db.InstPollOption.findAll({
                where: { loungeId: loungeIds },
                attributes: ["pollOptionId", "loungeId"],
                raw: true
            });

            const allPollOptionIds = allPollOptions.map(option => option.pollOptionId);
            const userVotes = await db.InstPollOptionVote.findAll({
                where: {
                    personId: getInstOrgUserData.userSeqId,
                    pollOptionId: allPollOptionIds,
                },
                attributes: ["pollOptionId"],
                raw: true
            });
            const votedOptionIds = new Set(userVotes.map(vote => vote.pollOptionId));

            const formattedLoungeList = loungeList.map(lounge => ({
                ...lounge.toJSON(),
                options: lounge.options?.map(option => ({
                    ...option.toJSON(),
                    isVoted: votedOptionIds.has(option.pollOptionId),
                })) || [],
                media: lounge.media.map(media => ({
                    mediaId: media.loungeMediaId,
                    mediaPath: `${basePath}${media.mediaPath}`,
                    mediaSize: media.mediaSize
                }))
            }));

            return {
                data: queryLimit ? {
                    loungeList: formattedLoungeList,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    loungeList: formattedLoungeList,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getPendingLongueList(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "" } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        const basePath = `${process.env.BASE_URL}`;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const searchCondition = {
                ...(search && {
                    title: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                orgId,
                ...(getInstOrgUserData && { personId: getInstOrgUserData.userSeqId }),
                status: {
                    [Op.in]: ['pending', 'rejected']
                },
            };

            const { rows: loungeList, count: total } = await db.InstLounge.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
                order: [['loungeId', 'DESC']],
                distinct: true,
                include: [{
                    model: db.InstLoungeMedia,
                    as: 'media',
                    required: false,
                    attributes: ['loungeMediaId', 'mediaPath', 'mediaSize']
                },
                {
                    model: db.InstPollOption,
                    as: 'options',
                    required: false,
                    attributes: ['pollOptionId', 'optionTag', 'votesCount']
                }]
            });

            const formattedLoungeList = loungeList.map(lounge => ({
                ...lounge.toJSON(),
                media: lounge.media.map(media => ({
                    mediaId: media.loungeMediaId,
                    mediaPath: `${basePath}${media.mediaPath}`,
                    mediaSize: media.mediaSize
                }))
            }));

            return {
                data: queryLimit ? {
                    loungeList: formattedLoungeList,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    loungeList: formattedLoungeList,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async createLounge(req, res, next) {
        const { title, description, pollQuestion, longueType = 'post', pollOptions = [], isPollAllowMultipleAns = false } = req.body;
        const { orgId, personId, orgType, userEmail } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const createLoungeData = await db.InstLounge.create({
                title,
                description,
                longueType,
                status: "pending",
                orgId,
                pollQuestion,
                noOfComments: 0,
                isPollAllowMultipleAns: isPollAllowMultipleAns,
                personId: getInstOrgUserData.userSeqId
            });
            if (!createLoungeData) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }

            const uploadedMedia = req.files || [];
            let mediaData = [];
            for (const file of uploadedMedia) {
                const fileName = await upload_file(req, res, next, file.fieldname, uploadDir.INST_LOUNGE_MEDIA_DIR);
                if (fileName) {
                    mediaData.push({
                        loungeId: createLoungeData.loungeId,
                        mediaPath: `${uploadDir.UPLOAD_DIR}/${uploadDir.INST_LOUNGE_MEDIA_DIR}/${fileName}`,
                        mediaSize: file.size,
                    });
                }
            }
            if (mediaData.length > 0) {
                mediaData = await db.InstLoungeMedia.bulkCreate(mediaData);
            }

            if (longueType === 'poll') {
                await Promise.all(
                    pollOptions.map((option) =>
                        db.InstPollOption.create({
                            loungeId: createLoungeData.loungeId,
                            optionTag: option
                        })
                    )
                );
            }

            // await InstAdminNotification.create({
            //     orgId,
            //     notificationType: longueType == 'post' ? 'loungeCreated' : 'pollcreated',
            //     notificationIdentifier: createLoungeData.loungeId
            // });
            let deptData = orgType == 'college' ? await db.InstCollegeDepartment.findOne({ where: { deptId: getInstOrgUserData.deptId } }) : null;
            await sendOrgAdminNotification(req, res, orgId, {
                orgId,
                notificationType: longueType == 'post' ? 'loungeCreated' : 'pollcreated',
                notificationIdentifier: createLoungeData.loungeId
            }, longueType == 'post' ? 'loungeCreated' : 'pollcreated', {
                title: title,
                userName: getInstOrgUserData.firstName + ' ' + getInstOrgUserData.lastName,
                userEmail: userEmail,
                deptName: deptData ? deptData.deptName : null,
                passoutYear: orgType == 'college' ? getInstOrgUserData.passoutYear : null,
            });

            await db.UserActivity.create({
                personId: getInstOrgUserData.userSeqId,
                activityType: longueType == 'post' ? 'loungeCreated' : 'pollcreated',
                activityTypeIdentifier: createLoungeData.loungeId,
                moduleType: 'lounge',
                moduleId: createLoungeData.loungeId
            });

            return {
                data: { createLoungeData, media: mediaData }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async followUnfollowLounge(req, res, next, isAdmin = false) {
        const { loungeId } = req.body;
        const { orgId, personId, orgAdminId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = !isAdmin ?
                await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } })
                : await OrgAdmin.findOne({ where: { orgAdminId } });

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                }
            });

            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const existingFollow = await db.InstFollowLounge.findOne({
                where: {
                    loungeId,
                    isAddedByAdmin: isAdmin,
                    personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId
                }
            });

            let responseMsg = userApiResponses.instLounge.UNFOLLOW_LONGUE;
            if (existingFollow) {
                await existingFollow.destroy();
                if (getLongueData.isCreatedByAdmin) {
                    await db.InstAdminNotification.destroy({
                        where: {
                            orgId,
                            notificationType: 'followLounge',
                            notificationIdentifier: existingFollow.longueFollowId
                        }
                    });
                } else {
                    await db.InstUserNotification.destroy({
                        where: {
                            notificationType: 'followLounge',
                            notificationIdentifier: existingFollow.longueFollowId,
                            personId: getLongueData.personId,
                            senderId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId
                        }
                    });

                    await db.UserActivity.destroy({
                        where: {
                            personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId,
                            activityType: 'followLounge',
                            activityTypeIdentifier: existingFollow.longueFollowId,
                            moduleType: 'lounge',
                            moduleId: loungeId
                        }
                    });
                }

            } else {
                let createdData = await db.InstFollowLounge.create({
                    loungeId,
                    isAddedByAdmin: isAdmin,
                    personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId
                });
                if (getLongueData.isCreatedByAdmin) {
                    // await InstAdminNotification.create({
                    //     orgId,
                    //     notificationType: 'followLounge',
                    //     notificationIdentifier: createdData.longueFollowId
                    // });
                    await sendOrgAdminNotification(req, res, orgId, {
                        orgId,
                        notificationType: 'followLounge',
                        notificationIdentifier: createdData.longueFollowId
                    });
                } else {
                    await db.InstUserNotification.create({
                        orgId: orgId,
                        notificationType: 'followLounge',
                        notificationIdentifier: createdData.longueFollowId,
                        personId: getLongueData.personId,
                        senderId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId
                    });

                    const getReceiverOrgUserData = await db.InstOrgUser.findOne({ where: { userSeqId: getLongueData.personId, orgId: orgId } }) ||
                        await db.InstCollegeUser.findOne({ where: { userSeqId: getLongueData.personId, orgId: orgId } });

                    getReceiverOrgUserData.isPostNotificationAllowed && await sendPushNotifications(getLongueData.personId,
                        'Follow Lounge',
                        'Your longue has been followed by ' + getInstOrgUserData?.firstName + ' ' + getInstOrgUserData?.lastName,
                        { loungeId }, req.db);

                    !isAdmin && getInstOrgUserData.userSeqId == getReceiverOrgUserData.userSeqId && await db.UserActivity.create({
                        personId: getReceiverOrgUserData.userSeqId,
                        activityType: 'followLounge',
                        activityTypeIdentifier: createdData.longueFollowId,
                        moduleType: 'lounge',
                        moduleId: loungeId
                    });
                }
                responseMsg = userApiResponses.instLounge.FOLLOW_LONGUE;
            }

            return {
                responseMsg
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async deleteLounge(req, res) {
        const { loungeId } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                }
            });

            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }
            const mediaData = await db.InstLoungeMedia.findAll({ where: { loungeId: loungeId } });
            for (const media of mediaData) {
                await delete_file(media.mediaPath);
            }
            await db.InstLoungeMedia.destroy({ where: { loungeId: loungeId } });
            const commentsIds = await db.InstLoungeComment.findAll({
                where: { loungeId },
                attributes: ['longueCommentId'],
                raw: true,
            }).then(comments => comments.map(item => item.longueCommentId));

            if (commentsIds.length > 0) {
                await Promise.all([
                    db.InstUserNotification.destroy({
                        where: {
                            notificationType: { [Op.in]: ['loungeCommentAdded'] },
                            notificationIdentifier: { [Op.in]: commentsIds },
                        }
                    }),
                    db.InstAdminNotification.destroy({
                        where: {
                            notificationType: { [Op.in]: ['addedCommentInYourLounge', 'loungeCreated', 'pollcreated'] },
                            notificationIdentifier: { [Op.in]: commentsIds },
                        }
                    })
                ]);
            }

            let favLoungeIds = await db.InstFavouriteLounge.findAll({
                where: { loungeId },
                attributes: ['favoriteLoungeId'],
                raw: true
            });
            favLoungeIds = favLoungeIds.map(item => item.favoriteLoungeId);
            if (favLoungeIds.length > 0) {
                await db.InstUserNotification.destroy({
                    where: {
                        notificationType: { [Op.in]: ['loungeAddedToFavList'] },
                        notificationIdentifier: { [Op.in]: favLoungeIds },
                    }
                });
                await db.InstAdminNotification.destroy({
                    where: {
                        notificationType: { [Op.in]: ['loungeAddedToFavList'] },
                        notificationIdentifier: { [Op.in]: favLoungeIds },
                    }
                });
            }

            await db.InstLoungeComment.destroy({ where: { loungeId: loungeId } });
            await db.InstFavouriteLounge.destroy({ where: { loungeId: loungeId } });
            await db.InstAdminNotification.destroy({
                where: {
                    notificationType: { [Op.in]: ['loungeCreated', 'pollcreated'] },
                    notificationIdentifier: loungeId
                }
            });

            await db.InstUserNotification.destroy({
                where: {
                    notificationType: { [Op.in]: ['loungeApprovedByAdmin', 'loungeRejectedByAdmin'] },
                    notificationIdentifier: loungeId
                }
            });

            await db.InstLounge.destroy({
                where: {
                    loungeId: loungeId,
                }
            });

            await db.UserActivity.destroy({
                where: {
                    [Op.or]: [
                        {
                            activityType: {
                                [Op.in]: ['loungeCreated', 'pollcreated']
                            },
                            activityTypeIdentifier: loungeId
                        },
                        {
                            moduleType: 'lounge',
                            moduleId: loungeId,

                        }
                    ]
                }
            });

            await db.InstPollOption.destroy({ where: { loungeId } });
            await db.InstPollVote.destroy({ where: { loungeId } });

            return true;

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async closeLongue(req, res) {
        const { loungeId } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    status: "approved",
                    personId: getInstOrgUserData.userSeqId
                }
            });

            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }
            if (!getLongueData || getLongueData.status === "closed") {
                throw new CustomError(userApiResponses.instLounge.LONGUE_ALREADY_CLOSED, StatusCodes.BAD_REQUEST);
            }
            const closeLongue = await db.InstLounge.update({
                status: "closed",
            }, {
                where: {
                    loungeId: loungeId,
                }
            });

            await sendOrgAdminNotification(req, res, orgId, {
                orgId,
                notificationType: 'closedLounge',
                notificationIdentifier: loungeId
            }, 'closedLounge');

            const updatedLongue = await db.InstLounge.findOne({ where: { loungeId: loungeId } });
            return {
                data: { closeLongue: updatedLongue }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async undoCloseLounge(req, res) {
        const { loungeId } = req.body;
        const { orgId, personId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            const getLoungeData = await db.InstLounge.findOne({
                where: {
                    loungeId,
                    orgId,
                    status: "closed",
                    personId: getInstOrgUserData.userSeqId
                }
            });

            if (!getLoungeData) {
                throw new CustomError(userApiResponses.instLounge.LOUNGE_NOT_FOUND_OR_NOT_CLOSED, StatusCodes.BAD_REQUEST);
            }

            await db.InstLounge.update(
                { status: "approved" },
                { where: { loungeId } }
            );

            const updatedLounge = await db.InstLounge.findOne({ where: { loungeId } });
            return {
                data: { lounge: updatedLounge }
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async updateLounge(req, res, next) {
        const { loungeId, title, description, mediaArray, pollOptions, pollQuestion, isPollAllowMultipleAns = false } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                }
            });

            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const updateLounge = await db.InstLounge.update({
                title,
                description,
                pollQuestion,
                isPollAllowMultipleAns
            }, {
                where: {
                    loungeId: loungeId,
                }
            });
            if (!updateLounge) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }
            const updatedData = await db.InstLounge.findOne({ where: { loungeId: loungeId } });

            const uploadedMedia = req.files || [];
            const newMediaData = [];
            for (const file of uploadedMedia) {
                const fileName = await upload_file(req, res, next, file.fieldname, uploadDir.INST_LOUNGE_MEDIA_DIR);
                if (fileName) {
                    newMediaData.push({
                        loungeId: loungeId,
                        mediaPath: `${uploadDir.UPLOAD_DIR}/${uploadDir.INST_LOUNGE_MEDIA_DIR}/${fileName}`,
                        mediaSize: file.size,
                    });
                }
            }

            const existingMedia = await db.InstLoungeMedia.findAll({ where: { loungeId: loungeId } });
            const existingMediaIds = existingMedia.map(media => media.loungeMediaId);

            let mediaToKeep = mediaArray?.length ? mediaArray.map(id => parseInt(id)) : [];
            const mediaToDelete = existingMediaIds.filter(loungeMediaId => !mediaToKeep.includes(loungeMediaId));

            for (const loungeMediaId of mediaToDelete) {
                const mediaRecord = existingMedia.find(media => media.loungeMediaId === loungeMediaId);
                if (mediaRecord) {
                    await delete_file(mediaRecord.mediaPath);
                    await db.InstLoungeMedia.destroy({ where: { loungeMediaId } });
                }
            }
            if (newMediaData.length > 0) {
                await db.InstLoungeMedia.bulkCreate(newMediaData);
            }
            const mediaData = await db.InstLoungeMedia.findAll({ where: { loungeId: loungeId } });

            if (getLongueData.longueType === 'poll') {
                const existingOptions = await db.InstPollOption.findAll({
                    where: { loungeId: loungeId },
                    attributes: ['pollOptionId', 'optionTag'],
                });

                const existingOptionTags = existingOptions.map(option => option.optionTag);

                const newOptions = pollOptions.filter(option => !existingOptionTags.includes(option));

                const optionsToRemove = existingOptions.filter(option => !pollOptions.includes(option.optionTag));
                if (newOptions.length > 0) {
                    await Promise.all(
                        newOptions.map(option =>
                            db.InstPollOption.create({
                                loungeId: loungeId,
                                optionTag: option
                            })
                        )
                    );
                }

                if (optionsToRemove.length > 0) {
                    await db.InstPollOption.destroy({
                        where: {
                            pollOptionId: optionsToRemove.map(option => option.pollOptionId),
                        },
                    });
                }
            }

            return {
                data: { updateLounge: updatedData, media: mediaData }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async addToFavouriteLounge(req, res, isAdmin = false) {
        const { loungeId } = req.body;
        const { orgId, personId, orgAdminId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = !isAdmin ?
                await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } })
                : await OrgAdmin.findOne({ where: { orgAdminId } });

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    status: "approved"
                }
            })
            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }
            const favouriteLounge = await db.InstFavouriteLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    isAddedByAdmin: isAdmin,
                    personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId
                }
            });
            if (favouriteLounge) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_ALREADY_FAVOURITE, StatusCodes.BAD_REQUEST);
            }
            const addToFavourite = await db.InstFavouriteLounge.create({
                loungeId: loungeId,
                personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId,
                isAddedByAdmin: isAdmin,
                orgId
            });

            if (getLongueData.isCreatedByAdmin) {
                await sendOrgAdminNotification(req, res, orgId, {
                    orgId,
                    notificationType: 'loungeAddedToFavList',
                    notificationIdentifier: addToFavourite.favoriteLoungeId
                });
            } else {

                let getOrgUserData = await db.InstOrgUser.findOne({ where: { userSeqId: getLongueData.personId, orgId: orgId } }) || await db.InstCollegeUser.findOne({ where: { userSeqId: getLongueData.personId, orgId: orgId } });

                await db.InstUserNotification.create({
                    orgId: orgId,
                    notificationType: 'loungeAddedToFavList',
                    notificationIdentifier: addToFavourite.favoriteLoungeId,
                    personId: getLongueData.personId,
                    senderId: orgAdminId
                });

                getOrgUserData.isPostNotificationAllowed && await sendPushNotifications(getLongueData.personId,
                    'Lounge Added to Favorites',
                    getInstOrgUserData?.firstName + ' ' + getInstOrgUserData?.lastName + 'has been added your lounge to their favourite list',
                    { loungeId }, req.db);

            }

            if (!addToFavourite) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }
            return {
                data: { addToFavourite }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async removeFromFavouriteLongue(req, res, isAdmin = false) {
        const { loungeId } = req.body;
        const { orgId, personId, orgAdminId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    status: "approved"
                }
            })
            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserData = !isAdmin ?
                await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } })
                : null;

            const favouriteLounge = await db.InstFavouriteLounge.findOne({
                where: {
                    loungeId: loungeId,
                    isAddedByAdmin: isAdmin,
                    personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId,
                    orgId,
                }
            });

            if (!favouriteLounge) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND_IN_FAVOURITE_LIST, StatusCodes.BAD_REQUEST);
            }

            await db.InstFavouriteLounge.destroy({
                where: {
                    favoriteLoungeId: favouriteLounge.favoriteLoungeId
                }
            });

            if (getLongueData.isCreatedByAdmin) {
                await db.InstAdminNotification.destroy({
                    where: {
                        orgId,
                        notificationType: 'loungeAddedToFavList',
                        notificationIdentifier: favouriteLounge.favoriteLoungeId
                    }
                });
            } else {
                await db.InstUserNotification.destroy({
                    where: {
                        orgId: orgId,
                        notificationType: 'loungeAddedToFavList',
                        notificationIdentifier: favouriteLounge.favoriteLoungeId
                    },
                });
            }

            return true;

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async getFavouriteLounge(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, search } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        const basePath = `${process.env.BASE_URL}`;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            if (!getInstOrgUserData) {
                throw new CustomError("User not found in organization or college", StatusCodes.BAD_REQUEST);
            }

            const userId = getInstOrgUserData.userSeqId;

            const { rows: favouriteLounge, count: total } = await db.InstFavouriteLounge.findAndCountAll({
                where: {
                    personId: userId,
                    orgId,
                },
                include: [
                    {
                        model: db.InstLounge,
                        as: "lounge",
                        required: true,
                        where: search ? { title: { [Op.like]: `%${search}%` } } : {},
                        include: [
                            {
                                model: db.InstLoungeMedia,
                                as: "media",
                                required: false,
                                attributes: ["loungeMediaId", "mediaPath", "mediaSize"],
                            },
                            {
                                model: db.InstPollOption,
                                as: "options",
                                required: false,
                                attributes: ["pollOptionId", "optionTag", "votesCount"],
                            },
                        ],
                    },
                ],
                order: [["createdAt", "DESC"]],
                limit: queryLimit,
                offset,
            });

            const loungeIds = favouriteLounge.map(item => item.lounge.loungeId);
            const allPollOptions = await db.InstPollOption.findAll({
                where: { loungeId: loungeIds },
                attributes: ["pollOptionId", "loungeId"],
                raw: true
            });

            const allPollOptionIds = allPollOptions.map(option => option.pollOptionId);
            const userVotes = await db.InstPollOptionVote.findAll({
                where: {
                    personId: userId,
                    pollOptionId: allPollOptionIds,
                },
                attributes: ["pollOptionId"],
                raw: true
            });

            const followedLoungeData = await db.InstFollowLounge.findAll({
                where: {
                    personId: getInstOrgUserData.userSeqId,
                },
                attributes: ["loungeId"],
                raw: true
            });

            const votedOptionIds = new Set(userVotes.map(vote => vote.pollOptionId));
            const followedLoungeIds = new Set(followedLoungeData.map(followed => followed.loungeId));
            const formattedFavouriteLounge = favouriteLounge.map(item => ({
                loungeId: item.loungeId,
                lounge: {
                    loungeId: item.lounge.loungeId,
                    title: item.lounge.title,
                    description: item.lounge.description,
                    media: item.lounge.media?.map(media => ({
                        mediaId: media.loungeMediaId,
                        mediaPath: `${basePath}${media.mediaPath}`,
                        mediaSize: media.mediaSize
                    })) || [],
                    options: item.lounge.options?.map(option => ({
                        ...option.toJSON(),
                        isVoted: votedOptionIds.has(option.pollOptionId),
                    })) || [],
                    isFollowed: followedLoungeIds.has(item.lounge.loungeId),
                }
            }));

            return {
                data: {
                    longuesList: formattedFavouriteLounge,
                    total,
                    totalPages: Math.ceil(total / queryLimit),
                    currentPage: Number(page),
                }
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getFollowedLounge(req, res, isAdmin = false) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, search } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        const basePath = `${process.env.BASE_URL}`;
        const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}` + "/"

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, isApproved: true },
            });

            if (!organisationExist) {
                throw new CustomError("Organization not found", StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            if (!getInstOrgUserData) {
                throw new CustomError("User not found in organization or college", StatusCodes.BAD_REQUEST);
            }

            const userId = getInstOrgUserData.userSeqId;

            const { rows: followedLounge, count: total } = await db.InstFollowLounge.findAndCountAll({
                where: {
                    personId: userId,
                    isAddedByAdmin: isAdmin
                },
                include: [
                    {
                        model: db.InstLounge,
                        as: "lounge",
                        required: true,
                        raw: true,
                        where: {
                            status: 'approved',
                            orgId: orgId,
                            ...(search && {
                                title: {
                                    [Op.like]: `%${search}%`,
                                },
                            }),
                        },
                        include: [
                            {
                                model: db.InstLoungeMedia,
                                as: "media",
                                required: false,
                                attributes: ["loungeMediaId", "mediaPath", "mediaSize"],
                            },
                            {
                                model: db.InstPollOption,
                                as: "options",
                                required: false,
                                attributes: ["pollOptionId", "optionTag", "votesCount"],
                            },
                            {
                                model: organisationExist.orgType == "college" ? db.InstCollegeUser : db.InstOrgUser,
                                as: organisationExist.orgType == "college" ? "collegeUser" : "orgUser",
                                attributes: ["userSeqId", "profileUrl", "orgId", 'personId'],
                                required: true,
                                // include: [{
                                //     model: AppUser,
                                //     as: "appUser",
                                //     attributes: ["personId", "firstName", "lastName", "linkedinProfileUrl"],
                                // }]
                            }
                        ],
                    },
                ],
                order: [["createdAt", "DESC"]],
                limit: queryLimit,
                offset,
            });

            const loungeIds = followedLounge.map(item => item.lounge.loungeId);
            const allPollOptions = await db.InstPollOption.findAll({
                where: { loungeId: loungeIds },
                attributes: ["pollOptionId", "loungeId"],
                raw: true
            });

            const allPollOptionIds = allPollOptions.map(option => option.pollOptionId);
            const userVotes = await db.InstPollOptionVote.findAll({
                where: {
                    personId: userId,
                    pollOptionId: allPollOptionIds,
                },
                attributes: ["pollOptionId"],
                raw: true
            });

            const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
            const votedOptionIds = new Set(userVotes.map(vote => vote.pollOptionId));
            const formattedFollowedLounge = await Promise.all(
                followedLounge.map(async (item) => {
                    const loungeData = item.lounge.toJSON();
                    const favouriteLoungeData = await db.InstFavouriteLounge.findOne({
                        where: {
                            personId: getInstOrgUserData.userSeqId,
                            loungeId: loungeData.loungeId
                        }
                    });

                    return {
                        loungeId: item.loungeId,
                        lounge: {
                            ...item.lounge.toJSON(),
                            loungeId: item.lounge.loungeId,
                            title: item.lounge.title,
                            description: item.lounge.description,
                            media: item.lounge.media?.map(media => ({
                                mediaId: media.loungeMediaId,
                                mediaPath: `${basePath}${media.mediaPath}`,
                                mediaSize: media.mediaSize
                            })) || [],
                            collegeUser: !item?.lounge?.isCreatedByAdmin && item?.lounge?.collegeUser ? {
                                ...item.lounge.collegeUser.toJSON(),
                                appUser: await AppUser.findOne({
                                    where: {
                                        personId: item.lounge.collegeUser.personId
                                    },
                                    attributes: ["personId", "firstName", "lastName", "linkedinProfileUrl"]
                                }),
                                profileUrl: item?.lounge?.collegeUser?.profileUrl ? `${baseUserPath}${item.lounge.collegeUser.profileUrl}` : null,
                            } : null,
                            orgUser: !item?.lounge?.isCreatedByAdmin && item?.lounge?.orgUser ? {
                                ...item.lounge.orgUser.toJSON(),
                                appUser: await AppUser.findOne({
                                    where: {
                                        personId: item.lounge.orgUser.personId
                                    },
                                    attributes: ["personId", "firstName", "lastName", "linkedinProfileUrl"]
                                }),
                                profileUrl: item.lounge.orgUser.profileUrl ? `${baseUserPath}${item.lounge.orgUser.profileUrl}` : null,
                            } : null,
                            adminData: item?.lounge?.isCreatedByAdmin ? {
                                firstName: organisationExist.adminFirstName,
                                lastName: organisationExist.adminLastName,
                                orgId: organisationExist.orgId,
                                orgName: organisationExist.orgName,
                                logo: organisationExist.logo ? `${baseUrl}/${organisationExist.logo}` : null
                            } : null,
                            options: item.lounge.options?.map(option => ({
                                ...option.toJSON(),
                                isVoted: votedOptionIds.has(option.pollOptionId),
                            })) || [],
                            isFavourite: !!favouriteLoungeData,
                        }
                    };
                })
            );

            return {
                data: {
                    longuesList: formattedFollowedLounge,
                    total,
                    totalPages: Math.ceil(total / queryLimit),
                    currentPage: Number(page),
                }
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async addCommentToLongue(req, res, isAdmin = false) {
        const { loungeId, comment } = req.body;
        const { orgId, personId, orgAdminId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, isApproved: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserData = !isAdmin ?
                await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } })
                : await OrgAdmin.findOne({ where: { orgAdminId } });

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    status: "approved"
                }
            })

            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }
            const addedComment = await db.InstLoungeComment.create({
                loungeId: loungeId,
                comment,
                orgId,
                isAddedByAdmin: isAdmin,
                personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId,
            });

            getLongueData.noOfComments = await db.InstLoungeComment.count({ where: { loungeId } });
            getLongueData.save();

            if (!addedComment) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }

            const followers = await db.InstFollowLounge.findAll({
                where: { loungeId },
                raw: true
            });

            const followersList = [
                ...followers.map(f => ({
                    personId: f.personId,
                    isAddedByAdmin: f.isAddedByAdmin,
                })),
                {
                    personId: getLongueData.personId,
                    isAddedByAdmin: getLongueData.isCreatedByAdmin
                }
            ];

            for (const follower of followersList) {
                let userSeqId = isAdmin ? orgAdminId : getInstOrgUserData.userSeqId;
                if (!follower.personId || userSeqId == follower.personId) continue;

                if (follower.isAddedByAdmin) {
                    await sendOrgAdminNotification(req, res, orgId, {
                        orgId,
                        notificationType: 'addedCommentInYourLounge',
                        notificationIdentifier: addedComment.longueCommentId
                    });
                } else {

                    const getInstOrgUser = organisationExist.orgType !== 'college' ? await db.InstOrgUser.findOne({ where: { userSeqId: follower.personId, orgId: orgId } }) :
                        await db.InstCollegeUser.findOne({ where: { userSeqId: follower.personId, orgId: orgId } });

                    await db.InstUserNotification.create({
                        orgId: orgId,
                        notificationType: 'loungeCommentAdded',
                        notificationIdentifier: addedComment.longueCommentId,
                        personId: follower.personId,
                        senderId: userSeqId
                    });

                    getInstOrgUser.isPostNotificationAllowed && await sendPushNotifications(follower.personId,
                        'Lounge Comment Posted',
                        getInstOrgUserData?.firstName + ' ' + getInstOrgUserData?.lastName + 'has been posted comment on your lounge',
                        { loungeId }, req.db);

                    !isAdmin && follower.personId == getInstOrgUserData.userSeqId && await db.UserActivity.create({
                        personId: getInstOrgUserData.userSeqId,
                        activityType: 'loungeCommentAdded',
                        activityTypeIdentifier: addedComment.longueCommentId,
                        moduleType: 'lounge',
                        moduleId: loungeId
                    });
                }
            }

            return {
                data: { addedComment }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getLongueComments(req, res) {
        const { loungeId } = req.query;
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, isApproved: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const { rows: comments, count: total } = await db.InstLoungeComment.findAndCountAll({
                where: {
                    loungeId,
                },
                include: [
                    {
                        model: organisationExist.orgType == 'college' ? db.InstCollegeUser : db.InstOrgUser,
                        as: organisationExist.orgType == 'college' ? 'collegeUser' : 'orgUser',
                        required: false,
                        attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId'],
                        where: search ? {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } }
                            ]
                        } : {},
                        // include: [{
                        //     model: AppUser,
                        //     as: 'appUser',
                        //     attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl'],
                        // }]
                    }
                ],
                order: [['createdAt', 'DESC']],
                limit: queryLimit,
                offset
            });

            const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`
            let mappedCommentData = await Promise.all(comments.map(async (comment) => {
                let commentData = comment.toJSON();

                if (organisationExist.orgType === 'college' && commentData.collegeUser) {
                    commentData.collegeUser.profileUrl = commentData?.collegeUser?.profileUrl ? `${baseUserPath}${commentData.collegeUser.profileUrl}` : null;
                    commentData.collegeUser.appUser = await AppUser.findOne({
                        where: { personId: commentData.collegeUser.personId },
                        attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl']
                    });
                }

                if (organisationExist.orgType !== 'college' && commentData.orgUser) {
                    commentData.orgUser.profileUrl = commentData?.orgUser?.profileUrl ? `${baseUserPath}${commentData.orgUser.profileUrl}` : null;
                    commentData.orgUser.appUser = await AppUser.findOne({
                        where: { personId: commentData.orgUser.personId },
                        attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl']
                    });
                }

                if (commentData.isAddedByAdmin) {
                    commentData.collegeUser = {};
                    commentData.orgUser = {};
                    commentData.adminData = {
                        firstName: organisationExist.adminFirstName,
                        lastName: organisationExist.adminLastName,
                        orgId: organisationExist.orgId,
                    };
                }

                return commentData;
            }));

            return {
                data: {
                    commentsList: mappedCommentData,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getLoungeList(req, res, longueListType = 'all', isAdmin = false, status = 'all') {
        const { orgId, personId, orgAdminId } = req.loggedInUser;
        let { page = 1, limit = 10, search = "", longueType = longueListType, loungeId, deptId, userType = 'all', filterDate, sortBy = "loungeId", sortOrder = "DESC" } = req.query;
        longueType = loungeId ? 'all' : longueType;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        const basePath = process.env.BASE_URL;
        const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}` + "/"

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        const statusArray = status && status.includes(',') ? status.split(',') : [];

        let loungeFilterDate = filterDate ? new Date(filterDate) : null;
        try {

            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserData = !isAdmin ?
                (await db.InstOrgUser.findOne({ where: { personId, orgId } })) ||
                (await db.InstCollegeUser.findOne({ where: { personId, orgId } })) : null;

            const userModel = organisationExist.orgType === "college" ? db.InstCollegeUser : db.InstOrgUser;
            const userAlias = organisationExist.orgType === "college" ? "collegeUser" : "orgUser";

            const followedLoungeData = await db.InstFollowLounge.findAll({
                where: {
                    personId: !isAdmin ? getInstOrgUserData.userSeqId : orgAdminId,
                    isAddedByAdmin: isAdmin
                },
                attributes: ["loungeId"],
                raw: true
            });
            const followedLoungeIds = followedLoungeData.map(followed => followed.loungeId);

            const favouriteLounge = await db.InstFavouriteLounge.findAll({
                where: {
                    personId: !isAdmin ? getInstOrgUserData.userSeqId : orgAdminId,
                    isAddedByAdmin: isAdmin,
                    orgId,
                }
            });

            const favouriteLoungeIds = favouriteLounge.map(favourite => favourite.loungeId);

            const startOfDay = new Date(`${filterDate}T00:00:00.000Z`);
            const endOfDay = new Date(`${filterDate}T23:59:59.999Z`);

            const order = [];
            if (sortBy === 'loungeId' || sortBy === 'createdAt') {
                order.push(['loungeId', sortOrder || 'ASC']);
            } else if (sortBy === 'noOfComments') {
                order.push(['noOfComments', sortOrder || 'ASC']);
            } else if (sortBy === 'status') {
                order.push(['status', sortOrder || 'ASC']);
            }
            // else if (organisationExist.orgType === "college" && sortBy === 'batch' || sortBy === 'userType') {
            //     sortBy === 'batch' ? order.push(['$collegeUser.deptId$', sortOrder || 'ASC']) : order.push(['$collegeUser.userType$', sortOrder || 'ASC']);
            // }

            const searchCondition = {
                ...(!isAdmin && { status: "approved" }),
                orgId,
                ...(filterDate && { createdAt: { [Op.between]: [startOfDay, endOfDay] } }),
                ...(longueType
                    && longueType !== 'all'
                    && longueType !== 'favourite'
                    && longueType !== 'followed'
                    && longueType !== 'following'
                    && { longueType }
                ),
                ...(loungeId && { loungeId }),
                ...(search && {
                    [Op.or]: [
                        { 'title': { [Op.like]: `%${search}%` } },
                        { 'pollQuestion': { [Op.like]: `%${search}%` } },
                        // organisationExist.orgType !== "college" && { '$orgUser.firstName$': { [Op.like]: `%${search}%` } },
                        // organisationExist.orgType !== "college" && { '$orgUser.lastName$': { [Op.like]: `%${search}%` } },
                        // organisationExist.orgType === "college" && { '$collegeUser.firstName$': { [Op.like]: `%${search}%` } },
                        // organisationExist.orgType === "college" && { '$collegeUser.lastName$': { [Op.like]: `%${search}%` } }
                    ]
                }),
                ...(status && statusArray.length <= 0 && (status != 'all') && { status }),
                ...(statusArray.length > 0 && { status: { [Op.in]: statusArray } }),

                ...(longueType === 'followed' && { loungeId: { [Op.in]: followedLoungeIds } }),
                ...(longueType === 'following' && { loungeId: { [Op.notIn]: followedLoungeIds } }),
                ...(longueType === 'favourite' && { loungeId: { [Op.in]: favouriteLoungeIds } })
            };

            const [
                approvedCount,
                pendingCount,
                rejectedCount,
                closedCount,
                allCount
            ] = await Promise.all([
                isAdmin ? db.InstLounge.count({ where: { orgId, status: 'approved' } }) : 0,
                isAdmin ? db.InstLounge.count({ where: { orgId, status: 'pending' } }) : 0,
                isAdmin ? db.InstLounge.count({ where: { orgId, status: 'rejected' } }) : 0,
                isAdmin ? db.InstLounge.count({ where: { orgId, status: 'closed' } }) : 0,
                isAdmin ? db.InstLounge.count({ where: { orgId } }) : 0
            ]);

            const { rows: loungeList, count: total } = await db.InstLounge.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
                order: order,
                distinct: true,
                include: [
                    {
                        model: db.InstLoungeMedia,
                        as: "media",
                        attributes: ["loungeMediaId", "mediaPath", "mediaSize"],
                    },
                    {
                        model: db.InstPollOption,
                        as: "options",
                        attributes: ["pollOptionId", "optionTag", "votesCount"],
                    },
                    {
                        model: userModel,
                        as: userAlias,
                        attributes: organisationExist.orgType === "college" ?
                            ["personId", "userSeqId", "profileUrl", "userType", "deptId", "passoutYear", "orgId"] :
                            ["personId", "userSeqId", "profileUrl", "orgId"],
                        // where: {
                        //     ...(userType !== 'all' && organisationExist.orgType === "college" && {
                        //         userType
                        //     }),
                        // },
                        include: organisationExist.orgType === "college" ? [
                            {
                                model: db.InstCollegeDepartment,
                                as: 'department',
                                // required: !!deptId,
                                // attributes: ['deptId', 'deptName'],
                                // where: {
                                //     deptId: deptId || { [Op.gt]: 0 }
                                // }
                            }
                        ] : [],
                    },
                ],
            });

            const formattedLoungeList = await Promise.all(
                loungeList.map(async (lounge) => {
                    const loungeData = lounge.toJSON();
                    let appUser = null;

                    if (loungeData[userAlias]) {
                        loungeData[userAlias].profileUrl = loungeData[userAlias]?.profileUrl ? `${baseUserPath}${loungeData[userAlias].profileUrl}` : null;

                        appUser = await AppUser.findOne({
                            where: { personId: loungeData[userAlias].personId },
                            attributes: ["personId", "firstName", "lastName", "linkedinProfileUrl"]
                        });

                        loungeData[userAlias].appUser = appUser || null;
                    }

                    if (lounge.isCreatedByAdmin) {
                        loungeData.collegeUser = {};
                        loungeData.orgUser = {};
                        loungeData.adminData = {
                            orgId: organisationExist.orgId,
                            firstName: organisationExist.adminFirstName,
                            lastName: organisationExist.adminLastName,
                            logo: organisationExist.logo ? `${baseUserPath}${organisationExist.logo}` : null,
                            orgName: organisationExist.orgName
                        };
                    }

                    const userVotes = !isAdmin ? await db.InstPollOptionVote.findAll({
                        where: {
                            personId: getInstOrgUserData.userSeqId,
                            pollOptionId: loungeData.options.map(option => option.pollOptionId)
                        },
                        attributes: ["pollOptionId"],
                        raw: true
                    }) : [];

                    const votedOptionIds = userVotes.map(vote => vote.pollOptionId);

                    return {
                        ...loungeData,
                        media: loungeData.media?.map(({ loungeMediaId, mediaPath, mediaSize }) => ({
                            mediaId: loungeMediaId,
                            mediaPath: `${basePath}${mediaPath}`,
                            mediaSize,
                        })) || [],
                        isFavourite: favouriteLoungeIds.includes(loungeData.loungeId),
                        options: loungeData.options.map(option => ({
                            ...option,
                            isVoted: votedOptionIds.includes(option.pollOptionId),
                        })),
                        isFollowed: followedLoungeIds.includes(loungeData.loungeId),
                        ...(loungeData[userAlias] && {
                            [userAlias]: {
                                ...loungeData[userAlias],
                                appUser: loungeData[userAlias].appUser || null,
                            }
                        }),
                    };
                })
            );

            return {
                data: {
                    loungeList: formattedLoungeList,
                    total,
                    totalPages: Math.ceil(total / queryLimit),
                    currentPage: Number(page),
                    approvedCount,
                    pendingCount,
                    rejectedCount,
                    closedCount,
                    allCount
                },
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // // await sequelize.close();
        }

    },

    async addVoteOrRemoveVote(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { loungeId, pollOptionId } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            if (!getInstOrgUserData) {
                throw new CustomError("User not found in organization or college", StatusCodes.BAD_REQUEST);
            }

            const getLoungeData = await db.InstLounge.findOne({
                where: {
                    loungeId,
                    orgId,
                }
            });

            if (!getLoungeData) {
                throw new CustomError(userApiResponses.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const pollOptionData = await db.InstPollOption.findOne({
                where: {
                    loungeId,
                    pollOptionId,
                }
            });

            if (!pollOptionData) {
                throw new CustomError(userApiResponses.instLounge.OPTION_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const existingVote = await db.InstPollOptionVote.findOne({
                where: {
                    pollOptionId,
                    personId: getInstOrgUserData.userSeqId,
                }
            });

            let responseMsg;

            const transaction = await sequelize.transaction();
            try {
                if (existingVote) {
                    await existingVote.destroy({ transaction });
                    responseMsg = userApiResponses.instLounge.REMOVE_POLL_VOTE;

                    await db.UserActivity.destroy({
                        where: {
                            personId: getInstOrgUserData.userSeqId,
                            activityType: 'voteForPoll',
                            activityTypeIdentifier: existingVote.pollOptionVoteId,
                            moduleType: 'lounge',
                            moduleId: loungeId
                        }
                    });

                } else {
                    if (!getLoungeData.isPollAllowMultipleAns) {
                        await db.InstPollOptionVote.destroy({
                            where: {
                                personId: getInstOrgUserData.userSeqId,
                                pollOptionId: {
                                    [Op.in]: await db.InstPollOption.findAll({
                                        attributes: ["pollOptionId"],
                                        where: { loungeId },
                                        raw: true
                                    }).then(options => options.map(o => o.pollOptionId))
                                }
                            },
                            transaction
                        });

                        await db.UserActivity.destroy({
                            where: {
                                personId: getInstOrgUserData.userSeqId,
                                activityType: 'voteForPoll',
                                moduleType: 'lounge',
                                moduleId: loungeId
                            }
                        });

                    }

                    let createdPollData = await db.InstPollOptionVote.create({
                        pollOptionId,
                        personId: getInstOrgUserData.userSeqId,
                    }, { transaction });

                    await db.UserActivity.create({
                        personId: getInstOrgUserData.userSeqId,
                        activityType: 'voteForPoll',
                        moduleType: 'lounge',
                        activityTypeIdentifier: createdPollData.pollOptionVoteId,
                        moduleId: loungeId
                    });

                    responseMsg = userApiResponses.instLounge.ADD_POLL_VOTE;
                }

                let allPollOptions = await db.InstPollOption.findAll({
                    where: { loungeId }
                });
                for (const option of allPollOptions) {
                    const voteCount = await db.InstPollOptionVote.count({
                        where: { pollOptionId: option.pollOptionId }, transaction
                    });

                    await db.InstPollOption.update(
                        { votesCount: voteCount },
                        { where: { pollOptionId: option.pollOptionId } }
                    );
                }

                await transaction.commit();
                return {
                    message: responseMsg
                };

            } catch (error) {
                await transaction.rollback();
                throw new CustomError("Failed to update poll vote", StatusCodes.INTERNAL_SERVER_ERROR);
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // // await sequelize.close();
        }

    },

    async getVoterList(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { loungeId } = req.query;
        const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            if (!getInstOrgUserData) {
                throw new CustomError("User not found in organization or college", StatusCodes.BAD_REQUEST);
            }

            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError("Organization not found or not approved", StatusCodes.BAD_REQUEST);
            }

            const getLoungeData = await db.InstLounge.findOne({ where: { loungeId, orgId } });
            if (!getLoungeData) {
                throw new CustomError(userApiResponses.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const pollOptions = await db.InstPollOption.findAll({
                where: { loungeId },
                attributes: ['pollOptionId', 'optionTag']
            });

            if (!pollOptions.length) {
                return { data: [] };
            }

            const pollOptionIds = pollOptions.map(option => option.pollOptionId);
            const votes = await db.InstPollOptionVote.findAll({
                where: { pollOptionId: pollOptionIds },
                include: [
                    {
                        model: organisationExist.orgType === "college" ? db.InstCollegeUser : db.InstOrgUser,
                        as: organisationExist.orgType === "college" ? "collegeUser" : "orgUser",
                        attributes: ["personId", "userSeqId", "profileUrl", "orgId"],
                        // include: [
                        //     {
                        //         model: AppUser,
                        //         as: "appUser",
                        //         attributes: ["personId", "firstName", "lastName", "linkedinProfileUrl"],
                        //     }
                        // ]
                    }
                ]
            });

            const votesByOption = {};
            for (const vote of votes) {
                const pollOptionId = vote.pollOptionId;
                const orgType = organisationExist.orgType;
                const userData = orgType === 'organisation' ? vote.orgUser : vote.collegeUser;

                const appUser = userData?.personId ? await AppUser.findOne({
                    where: { personId: userData.personId },
                    attributes: ['firstName', 'lastName', 'linkedinProfileUrl']
                }) : null;

                if (!votesByOption[pollOptionId]) {
                    votesByOption[pollOptionId] = {
                        voteCount: 0,
                        voterList: []
                    };
                }

                votesByOption[pollOptionId].voteCount++;
                votesByOption[pollOptionId].voterList.push({
                    userSeqId: userData?.userSeqId,
                    firstName: appUser?.firstName || null,
                    lastName: appUser?.lastName || null,
                    linkedinProfileUrl: appUser?.linkedinProfileUrl || null,
                    profileUrl: userData?.profileUrl ? `${baseUserPath}${userData.profileUrl}` : null
                });
            }

            const formattedPollOptions = pollOptions.map(option => ({
                pollOptionId: option.pollOptionId,
                optionTag: option.optionTag,
                voteCount: votesByOption[option.pollOptionId]?.voteCount || 0,
                voterList: votesByOption[option.pollOptionId]?.voterList || []
            }));

            return { data: formattedPollOptions };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getAllLounges(req, res, isAdmin = false) {
        const { longueType, status = 'all' } = req.query;
        let responseData = null;

        if (longueType === 'all') {
            responseData = await this.getLoungeList(req, res, 'all', isAdmin, status);
        } else if (longueType === 'favourite') {
            responseData = await this.getLoungeList(req, res, 'favourite', isAdmin, status);
        } else if (longueType === 'followed') {
            responseData = await this.getLoungeList(req, res, 'followed', isAdmin, status);
        } else if (longueType === 'following') {
            responseData = await this.getLoungeList(req, res, 'following', isAdmin, status);
        } else if (longueType === 'poll') {
            responseData = await this.getLoungeList(req, res, 'poll', isAdmin, status);
        } else if (longueType === 'post') {
            responseData = await this.getLoungeList(req, res, 'post', isAdmin, status);
        }

        return responseData;
    }

}

module.exports = instLoungeServices;