const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const { userApiResponses } = require('../../constant/userApiResponses');
const {
    AppUser,
    OrgDetail,
} = require('../../models');

const CustomError = require('../../utils/customError');
const { StatusCodes } = require('http-status-codes');
const { Op, Sequelize, DataTypes, where } = require('sequelize');
const { uploadDir } = require('../../constant');

const instLongueServices = {

    async getLongueList(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", status, loungeId } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        const basePath = `${process.env.BASE_URL}`;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const searchCondition = {
                ...(search && {
                    title: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                ...(status && (status != 'all' && status != 'uploadedByAdmin') && {
                    status
                }),
                ...(status && status == 'uploadedByAdmin' && {
                    isCreatedByAdmin: true
                }),
                ...(loungeId && {
                    loungeId
                }),
                orgId,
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
                    as: "options",
                    attributes: ["pollOptionId", "optionTag", "votesCount"],
                },
                {
                    model: req.loggedInUser.orgType == 'college' ? db.InstCollegeUser : db.InstOrgUser,
                    as: req.loggedInUser.orgType == 'college' ? 'collegeUser' : 'orgUser',
                    attributes: req.loggedInUser.orgType == 'college' ? ['personId', 'userSeqId', 'profileUrl', 'orgId', 'userType'] : ['userSeqId', 'profileUrl', 'orgId', 'personId'],
                    // include: [{
                    //     model: AppUser,
                    //     as: 'appUser',
                    //     attributes: ['personId', 'firstName', 'lastName'],
                    // }]
                }]
            });

            const formattedLoungeList = await Promise.all(loungeList.map(async (lounge) => {
                const loungeData = lounge.toJSON();

                let appUserData = loungeData.collegeUser?.personId || loungeData.orgUser?.personId ? await AppUser.findOne({
                    where: {
                        personId: loungeData.collegeUser?.personId || loungeData.orgUser?.personId
                    },
                    attributes: ['personId', 'firstName', 'lastName'],
                }) : null;

                if (req.loggedInUser.orgType === 'college' && loungeData.collegeUser?.profileUrl) {
                    loungeData.collegeUser.profileUrl = `${basePath}${loungeData.collegeUser.profileUrl}`;
                    loungeData.collegeUser.appUser = appUserData;
                }
                if (req.loggedInUser.orgType !== 'college' && loungeData.orgUser?.profileUrl) {
                    loungeData.orgUser.profileUrl = `${basePath}${loungeData.orgUser.profileUrl}`;
                    loungeData.orgUser.appUser = appUserData;
                }

                if (lounge.isCreatedByAdmin) {
                    loungeData.collegeUser = {};
                    loungeData.orgUser = {};
                    loungeData.adminData = {
                        firstName: req.loggedInUser.adminFirstName,
                        lastName: req.loggedInUser.adminLastName,
                        orgId: req.loggedInUser.orgId
                    };
                }

                return {
                    ...loungeData,
                    media: loungeData.media.map(media => ({
                        mediaId: media.loungeMediaId,  // Use correct field name
                        mediaPath: `${basePath}${media.mediaPath}`,
                        mediaSize: media.mediaSize
                    }))
                };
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
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async approveRejectLongue(req, res) {
        const { loungeId, status, rejectReason } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        const { orgId, orgName, orgType, websiteUrl } = req.loggedInUser;

        try {
            const lounge = await db.InstLounge.findOne({ where: { loungeId: loungeId, orgId, isCreatedByAdmin: false } });
            if (!lounge) {
                throw new CustomError(orgAdminAPIResponse.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const [updatedCount] = await db.InstLounge.update({ status, rejectReason }, { where: { loungeId: loungeId } });
            if (updatedCount === 0) {
                throw new CustomError(orgAdminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }

            await db.InstUserNotification.create({
                orgId: orgId,
                notificationType: status == 'approved' ? 'loungeApprovedByAdmin' : 'loungeRejectedByAdmin',
                notificationIdentifier: loungeId,
                personId: lounge.personId,
                senderId: orgId
            });

            let description = status == 'approved' ? 'Your lounge has been approved by admin' : 'Your lounge has been rejected by admin';
            const getInstOrgUserData = orgType !== 'college' ? await db.InstOrgUser.findOne({ where: { userSeqId: lounge.personId, orgId: orgId } }) :
                await db.InstCollegeUser.findOne({ where: { userSeqId: lounge.personId, orgId: orgId } });

            let appUser = await AppUser.findOne({ where: { personId: getInstOrgUserData.personId } });
            if (appUser && status == 'approved') {
                const mail_html = await getMailTemplate('user-lounge-approval.ejs', {
                    userName: getInstOrgUserData.firstName + ' ' + getInstOrgUserData.lastName,
                    title: lounge.title,
                    orgName: orgName,
                    websiteUrl: websiteUrl
                });
                sendMail(appUser.userEmail, 'Your Lounge Status - Approved', mail_html);
            }

            lounge.personId && await sendPushNotifications(lounge.personId,
                lounge.title,
                description,
                { loungeId: lounge.loungeId }, req.db);

            const updatedLounge = await db.InstLounge.findOne({ where: { loungeId: loungeId } });
            return {
                data: { approveRejectLongue: updatedLounge }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async createLounge(req, res, next) {
        const { title, description, pollQuestion, longueType = 'post', pollOptions = [], isPollAllowMultipleAns = false } = req.body;
        const { orgId, orgAdminId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const createLoungeData = await db.InstLounge.create({
                title,
                description,
                longueType,
                status: "approved",
                orgId,
                noOfComments: 0,
                pollQuestion,
                isCreatedByAdmin: true,
                personId: orgAdminId,
                isPollAllowMultipleAns: isPollAllowMultipleAns,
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

            let createdOptions = [];
            if (longueType === 'poll') {
                createdOptions = await Promise.all(
                    pollOptions.map((option) =>
                        db.InstPollOption.create({
                            loungeId: createLoungeData.loungeId,
                            optionTag: option
                        })
                    )
                );

                return {
                    data: { createLoungeData, media: mediaData, pollOptions: createdOptions }
                };
            }

            createLoungeData.options = createdOptions;
            return {
                data: { createLoungeData, media: mediaData }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async updateLounge(req, res, next) {
        const { loungeId, title, description, pollOptions, pollQuestion, isPollAllowMultipleAns = false, isMediaDelete } = req.body;
        const { orgId, orgAdminId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const getLongueData = await db.InstLounge.findOne({ where: { loungeId, orgId } });
            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const updateLounge = await db.InstLounge.update({
                title,
                description,
                pollQuestion,
                isPollAllowMultipleAns
            }, {
                where: { loungeId }
            });

            if (!updateLounge) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }

            const updatedData = await db.InstLounge.findOne({ where: { loungeId } });

            const uploadedMedia = req.files || [];
            const newMediaData = [];
            const basePath = `${process.env.BASE_URL}`;

            if (uploadedMedia.length > 0 || isMediaDelete) {
                const existingMedia = await db.InstLoungeMedia.findAll({ where: { loungeId } });
                for (const media of existingMedia) {
                    await delete_file(media.mediaPath);
                    await db.InstLoungeMedia.destroy({ where: { loungeMediaId: media.loungeMediaId } });
                }

                for (const file of uploadedMedia) {
                    const fileName = await upload_file(req, res, next, file.fieldname, uploadDir.INST_LOUNGE_MEDIA_DIR);
                    if (fileName) {
                        newMediaData.push({
                            loungeId,
                            mediaPath: `${uploadDir.UPLOAD_DIR}/${uploadDir.INST_LOUNGE_MEDIA_DIR}/${fileName}`,
                            mediaSize: file.size,
                        });
                    }
                }

                if (newMediaData.length > 0) {
                    await db.InstLoungeMedia.bulkCreate(newMediaData);
                }
            }

            let mediaData = await db.InstLoungeMedia.findAll({ where: { loungeId } });
            mediaData = mediaData.map(media => ({
                ...media.dataValues,
                mediaPath: `${basePath}${media.mediaPath}`,
            }));

            if (getLongueData.longueType === 'poll') {
                const existingOptions = await db.InstPollOption.findAll({
                    where: { loungeId },
                    attributes: ['pollOptionId', 'optionTag'],
                });

                const existingOptionTags = existingOptions.map(option => option.optionTag);
                const newOptions = pollOptions.filter(option => !existingOptionTags.includes(option));

                const optionsToRemove = existingOptions.filter(option => !pollOptions.includes(option.optionTag));

                if (newOptions.length > 0) {
                    await db.InstPollOption.bulkCreate(newOptions.map(option => ({ loungeId, optionTag: option })));
                }

                if (optionsToRemove.length > 0) {
                    await db.InstPollOption.destroy({
                        where: { pollOptionId: optionsToRemove.map(option => option.pollOptionId) },
                    });
                }
            }

            const pollOptionsData = await db.InstPollOption.findAll({ where: { loungeId } });
            return { data: { updateLounge: updatedData, media: mediaData, pollOptions: pollOptionsData } };

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteLounge(req, res, next) {
        const { loungeId } = req.query;
        const { orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const loungeData = await db.InstLounge.findOne({ where: { loungeId, orgId } });
            if (!loungeData) {
                throw new CustomError(orgAdminAPIResponse.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const mediaRecords = await db.InstLoungeMedia.findAll({ where: { loungeId } });
            for (const media of mediaRecords) {
                await delete_file(media.mediaPath);
            }
            await db.InstLoungeMedia.destroy({ where: { loungeId } });

            if (loungeData.longueType === 'poll') {
                await db.InstPollOption.destroy({ where: { loungeId } });
            }

            await db.InstLounge.destroy({ where: { loungeId } });

            let commentsIds = await db.InstLoungeComment.findAll({
                where: { loungeId },
                attributes: ['longueCommentId'],
                raw: true,
            });
            commentsIds = commentsIds.map(item => item.longueCommentId);
            if (commentsIds.length > 0) {
                await db.InstUserNotification.destroy({
                    where: {
                        notificationType: { [Op.in]: ['loungeCommentAdded'] },
                        notificationIdentifier: { [Op.in]: commentsIds },
                    }
                });
                await db.InstAdminNotification.destroy({
                    where: {
                        notificationType: { [Op.in]: ['addedCommentInYourLounge', 'loungeCreated', 'pollcreated'] },
                        notificationIdentifier: { [Op.in]: commentsIds },
                    }
                });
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

            await db.InstAdminNotification.destroy({
                where: {
                    notificationType: { [Op.in]: ['addedCommentInYourLounge', 'loungeCreated', 'pollcreated'] },
                    notificationIdentifier: loungeId
                }
            });

            await db.InstLoungeMedia.destroy({ where: { loungeId: loungeId } });
            await db.InstFavouriteLounge.destroy({ where: { loungeId: loungeId } });
            await db.InstLoungeComment.destroy({ where: { loungeId: loungeId } });
            await db.UserActivity.destroy({ where: { activityTypeIdentifier: loungeId } });
            await db.InstPollVote.destroy({ where: { loungeId } });

            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteMultipleLounges(req, res, next) {
        const { loungeIds } = req.body;
        const { orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        if (!Array.isArray(loungeIds) || loungeIds.length === 0) {
            throw new CustomError(orgAdminAPIResponse.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
        }

        try {
            for (const loungeId of loungeIds) {
                const loungeData = await db.InstLounge.findOne({ where: { loungeId, orgId } });
                if (!loungeData) {
                    throw new CustomError(orgAdminAPIResponse.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
                }

                const mediaRecords = await db.InstLoungeMedia.findAll({ where: { loungeId } });
                for (const media of mediaRecords) {
                    await delete_file(media.mediaPath);
                }
                await db.InstLoungeMedia.destroy({ where: { loungeId } });

                if (loungeData.longueType === 'poll') {
                    await db.InstPollOption.destroy({ where: { loungeId } });
                }

                await db.InstLounge.destroy({ where: { loungeId } });

                let commentsIds = await db.InstLoungeComment.findAll({
                    where: { loungeId },
                    attributes: ['longueCommentId'],
                    raw: true,
                });
                commentsIds = commentsIds.map(item => item.longueCommentId);
                if (commentsIds.length > 0) {
                    await db.InstUserNotification.destroy({
                        where: {
                            notificationType: { [Op.in]: ['loungeCommentAdded'] },
                            notificationIdentifier: { [Op.in]: commentsIds },
                        }
                    });
                    await db.InstAdminNotification.destroy({
                        where: {
                            notificationType: { [Op.in]: ['addedCommentInYourLounge', 'loungeCreated', 'pollcreated'] },
                            notificationIdentifier: { [Op.in]: commentsIds },
                        }
                    });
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

                await db.InstAdminNotification.destroy({
                    where: {
                        notificationType: { [Op.in]: ['addedCommentInYourLounge', 'loungeCreated', 'pollcreated'] },
                        notificationIdentifier: loungeId
                    }
                });

                await db.InstLoungeMedia.destroy({ where: { loungeId: loungeId } });
                await db.InstFavouriteLounge.destroy({ where: { loungeId: loungeId } });
                await db.InstLoungeComment.destroy({ where: { loungeId: loungeId } });
                await db.UserActivity.destroy({ where: { activityTypeIdentifier: loungeId } });
                await db.InstPollVote.destroy({ where: { loungeId } });

            }

            return true;

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async getVoterList(req, res) {
        const { orgId } = req.loggedInUser;
        const { loungeId } = req.query;
        const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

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
                        attributes: organisationExist.orgType === "college" ?
                            ["userSeqId", "profileUrl", "orgId", "firstName", "lastName", "userType"] :
                            ["userSeqId", "profileUrl", "orgId", "firstName", "lastName"],
                    }
                ]
            });

            const votesByOption = {};
            votes.forEach(vote => {
                const pollOptionId = vote.pollOptionId;
                let orgType = organisationExist.orgType;
                let userData = orgType == 'organisation' ? vote.orgUser : vote.collegeUser;
                if (!votesByOption[pollOptionId]) {
                    votesByOption[pollOptionId] = {
                        voteCount: 0,
                        voterList: []
                    };
                }

                votesByOption[pollOptionId].voteCount++;
                votesByOption[pollOptionId].voterList.push({
                    userSeqId: userData?.userSeqId,
                    firstName: userData?.firstName,
                    lastName: userData?.lastName,
                    userType: userData?.userType,
                    profileUrl: userData?.profileUrl ? `${baseUserPath}${userData.profileUrl}` :
                        userData?.profileUrl ? `${baseUserPath}${userData.profileUrl}` : null
                });
            });

            const formattedPollOptions = pollOptions.map(option => ({
                pollOptionId: option.pollOptionId,
                optionTag: option.optionTag,
                voteCount: votesByOption[option.pollOptionId]?.voteCount || 0,
                voterList: votesByOption[option.pollOptionId]?.voterList || []
            }));

            return { data: formattedPollOptions };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async closeLongue(req, res) {
        const { orgId } = req.loggedInUser;
        const { loungeId } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const getLongueData = await db.InstLounge.findOne({
                where: {
                    loungeId: loungeId,
                    orgId,
                    status: "approved",
                }
            });

            if (!getLongueData) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }
            if (!getLongueData || getLongueData.status === "closed") {
                throw new CustomError(userApiResponses.instLounge.LONGUE_ALREADY_CLOSED, StatusCodes.BAD_REQUEST);
            }

            await db.InstLounge.update({ status: "closed" }, {
                where: {
                    loungeId: loungeId,
                }
            });

            const updatedLongue = await db.InstLounge.findOne({ where: { loungeId: loungeId } });
            return {
                data: { closeLongue: updatedLongue }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async mulitpleCloseLongue(req, res) {
        const { orgId } = req.loggedInUser;
        const { loungeIds, status = "closed" } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            if (!Array.isArray(loungeIds) || loungeIds.length === 0) {
                throw new CustomError("No loungeIds provided", StatusCodes.BAD_REQUEST);
            }

            const loungesToClose = await db.InstLounge.findAll({
                where: {
                    loungeId: { [Op.in]: loungeIds },
                    orgId,
                    status: status === "closed" ? "approved" : "closed",
                }
            });

            if (loungesToClose.length === 0) {
                throw new CustomError(userApiResponses.instLounge.LONGUE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            status === 'closed' ? await db.InstLounge.update(
                { status: "closed" },
                {
                    where: {
                        loungeId: { [Op.in]: loungeIds },
                        status: "approved"
                    }
                }
            ) : await db.InstLounge.update(
                { status: "approved" },
                {
                    where: {
                        loungeId: { [Op.in]: loungeIds },
                        status: "closed"
                    }
                }
            );

            const updatedLounges = await db.InstLounge.findAll({
                where: { loungeId: { [Op.in]: loungeIds } }
            });

            return {
                data: { closeLounges: updatedLounges }
            };

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async undoCloseLounge(req, res) {
        const { orgId } = req.loggedInUser;
        const { loungeId } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const getLoungeData = await db.InstLounge.findOne({
                where: {
                    loungeId,
                    orgId,
                    status: "closed",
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
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async getLoungeFollowedList(req, res) {
        const { orgId } = req.loggedInUser;
        const { loungeId } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError("Organization not found or not approved", StatusCodes.BAD_REQUEST);
            }

            const getLoungeData = await db.InstLounge.findOne({ where: { loungeId, orgId } });
            if (!getLoungeData) {
                throw new CustomError(userApiResponses.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const followedUserList = await db.InstFollowLounge.findAll({
                where: { loungeId },
                include: [
                    {
                        model: organisationExist.orgType === "college" ? db.InstCollegeUser : db.InstOrgUser,
                        as: organisationExist.orgType === "college" ? "collegeUser" : "orgUser",
                        attributes: req.loggedInUser.orgType == 'college' ?
                            ['userSeqId', 'profileUrl', 'orgId', 'userType', 'personId', 'firstName', 'lastName']
                            : ['userSeqId', 'profileUrl', 'orgId', 'personId', 'firstName', 'lastName'],
                    }
                ]
            });

            const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            const updatedFollowedUserList = followedUserList?.length
                ? followedUserList.map((item) => {
                    let sanitizedItem = { ...item.toJSON() };

                    sanitizedItem = {
                        ...sanitizedItem,
                        orgUser: !item?.isAddedByAdmin && item?.orgUser ? {
                            ...item.orgUser.toJSON(),
                            profileUrl: item.orgUser.profileUrl ? `${baseUserPath}${item.orgUser.profileUrl}` : null,
                            appUser: {
                                personId: item.orgUser.personId,
                                lastName: item.orgUser.lastName,
                                firstName: item.orgUser.firstName,
                            }
                        } : null,
                        collegeUser: !item?.isAddedByAdmin && item?.collegeUser ? {
                            ...item.collegeUser.toJSON(),
                            profileUrl: item.collegeUser.profileUrl ? `${baseUserPath}${item.collegeUser.profileUrl}` : null,
                            appUser: {
                                personId: item.collegeUser.personId,
                                lastName: item.collegeUser.lastName,
                                firstName: item.collegeUser.firstName,
                            }
                        } : null,
                        adminData: item?.isAddedByAdmin
                            ? {
                                firstName: organisationExist.adminFirstName,
                                lastName: organisationExist.adminLastName,
                                orgId: organisationExist.orgId,
                                orgName: organisationExist.orgName,
                                logo: organisationExist.logo ? `${baseUserPath}${organisationExist.logo}` : null,
                            }
                            : null,
                    };

                    return {
                        ...sanitizedItem
                    };
                })
                : [];

            return { data: updatedFollowedUserList };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getFavouriteUserList(req, res) {
        const { orgId } = req.loggedInUser;
        const { loungeId } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError("Organization not found or not approved", StatusCodes.BAD_REQUEST);
            }

            const getLoungeData = await db.InstLounge.findOne({ where: { loungeId, orgId } });
            if (!getLoungeData) {
                throw new CustomError(userApiResponses.instLounge.LOUNGE_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            const followedUserList = await db.InstFavouriteLounge.findAll({
                where: { loungeId },
                include: [
                    {
                        model: organisationExist.orgType === "college" ? db.InstCollegeUser : db.InstOrgUser,
                        as: organisationExist.orgType === "college" ? "collegeUser" : "orgUser",
                        attributes: req.loggedInUser.orgType == 'college' ?
                            ['userSeqId', 'profileUrl', 'orgId', 'userType', 'personId', 'firstName', 'lastName']
                            : ['userSeqId', 'profileUrl', 'orgId', 'personId', 'firstName', 'lastName'],
                    }
                ],
                order: [
                    ['favoriteLoungeId', 'DESC'],
                ]
            });

            const baseUserPath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            const updatedFollowedUserList = followedUserList?.length
                ? followedUserList.map((item) => {
                    let sanitizedItem = { ...item.toJSON() };

                    sanitizedItem = {
                        ...sanitizedItem,
                        orgUser: !item?.isAddedByAdmin && item?.orgUser ? {
                            ...item.orgUser.toJSON(),
                            profileUrl: item.orgUser.profileUrl ? `${baseUserPath}${item.orgUser.profileUrl}` : null,
                            appUser: {
                                personId: item.orgUser.personId,
                                lastName: item.orgUser.lastName,
                                firstName: item.orgUser.firstName,
                            }
                        } : null,
                        collegeUser: !item?.isAddedByAdmin && item?.collegeUser ? {
                            ...item.collegeUser.toJSON(),
                            profileUrl: item.collegeUser.profileUrl ? `${baseUserPath}${item.collegeUser.profileUrl}` : null,
                            appUser: {
                                personId: item.collegeUser.personId,
                                lastName: item.collegeUser.lastName,
                                firstName: item.collegeUser.firstName,
                            }
                        } : null,
                        adminData: item?.isAddedByAdmin
                            ? {
                                firstName: organisationExist.adminFirstName,
                                lastName: organisationExist.adminLastName,
                                orgId: organisationExist.orgId,
                                orgName: organisationExist.orgName,
                                logo: organisationExist.logo ? `${baseUserPath}${organisationExist.logo}` : null,
                            }
                            : null,
                    };

                    return {
                        ...sanitizedItem
                    };
                })
                : [];

            return { data: updatedFollowedUserList };

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

};

module.exports = instLongueServices;