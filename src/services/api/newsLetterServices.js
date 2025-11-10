const { userApiResponses } = require('../../constant/userApiResponses');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const { OrgDetail, AppUser } = require('../../models');
const CustomError = require('../../utils/customError');
const { StatusCodes } = require('http-status-codes');
const { uploadDir } = require('../../constant');

const newsLetterServices = {

    async getNewsLetterList(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", type = "pagination", newsLetterId } = req.query;
        const isPagination = type === "pagination";
        const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
        const queryLimit = isPagination ? parseInt(limit) : undefined;
        const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            const savedNewsIds = await db.InstSaveNews.findAll({
                where: {
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                },
                attributes: ['newsId']
            }).then((saved) => saved.map((item) => item.newsId));

            const favouriteNewsIds = await db.InstFavouriteNews.findAll({
                where: {
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                },
                attributes: ['newsId']
            }).then((saved) => saved.map((item) => item.newsId));

            if (newsLetterId && type == "getDetail") {
                let newsletterData = await db.InstNewsLetter.findOne({
                    where: {
                        newsletterId: newsLetterId,
                        orgId
                    }
                });
                if (!newsletterData) {
                    throw new CustomError(orgAdminAPIResponse.newsLetter.INVALID_NEWSLETTER_ID, StatusCodes.BAD_REQUEST);
                }

                newsletterData.newsMediaUrl = newsletterData.newsMediaUrl ? basePath + newsletterData.newsMediaUrl : null;
                let newsId = parseInt(newsLetterId);

                return {
                    data: {
                        newsLettersList: {
                            ...newsletterData.toJSON(),
                            isSaved: savedNewsIds.includes(newsId),
                            isFavourite: favouriteNewsIds.includes(newsId)
                        },
                    }
                }

            }
            const searchCondition = {
                ...(search && {
                    title: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                ...(orgId && { orgId: orgId }),
            };

            const { rows: newsLetters, count: total } = await db.InstNewsLetter.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
                order: [['newsletterId', 'DESC']]
            });

            let newsLettersData = newsLetters;
            newsLettersData = newsLettersData.map((item) => ({
                ...item.toJSON(),
                newsMediaUrl: item.newsMediaUrl ? basePath + item.newsMediaUrl : null,
                isSaved: savedNewsIds.includes(item.newsletterId),
                isFavourite: favouriteNewsIds.includes(item.newsletterId),
            }));

            return {
                data: queryLimit ? {
                    newsLettersList: newsLettersData,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    newsLettersList: newsLettersData,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async saveNewsLetter(req, res) {
        const { newsLetterId } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const savedNewsLetter = await db.InstSaveNews.findOne({
                where: {
                    newsId: newsLetterId,
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                }
            });
            if (savedNewsLetter) {
                throw new CustomError(userApiResponses.newsLetter.NEWSLETTER_ALREADY_SAVED, StatusCodes.BAD_REQUEST);
            }

            const saveNewsLetterData = await db.InstSaveNews.create({
                newsId: newsLetterId,
                orgId,
                personId: getInstOrgUserData.userSeqId
            });
            if (!saveNewsLetterData) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }
            return {
                data: { saveNewsLetterData }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async removeSaveNewsLetter(req, res) {
        const { newsLetterId } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const savedNewsLetter = await db.InstSaveNews.findOne({
                where: {
                    newsId: newsLetterId,
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                }
            });

            if (!savedNewsLetter) {
                throw new CustomError(userApiResponses.newsLetter.NEWSLETTER_ALREADY_REMOVED_FROM_SAVED_LIST, StatusCodes.BAD_REQUEST);
            }

            await db.InstSaveNews.destroy({
                where: {
                    saveNewsId: savedNewsLetter.saveNewsId
                }
            });

            return true;
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getSavedNewsLetter(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, type = "pagination" } = req.query;
        const isPagination = type === "pagination";
        const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
        const queryLimit = isPagination ? parseInt(limit) : undefined;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const userId = getInstOrgUserData.userSeqId;
            const { rows: savedNewsLetter, count: total } = await db.InstSaveNews.findAndCountAll({
                where: {
                    personId: userId,
                    orgId,
                },
                attributes: ['newsId'],
                include: [
                    {
                        model: db.InstNewsLetter,
                        as: 'newsLetter',
                        required: true,
                    }
                ],
                order: [['createdAt', 'DESC']],
                limit: queryLimit,
                offset
            });
            if (!savedNewsLetter) {
                throw new CustomError(userApiResponses.newsLetter.NO_SAVED_NEWSLETTER_FOUND, StatusCodes.BAD_REQUEST);
            }

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            let savedNewsLetterData = savedNewsLetter;
            savedNewsLetterData.forEach((item) => {
                if (item.newsLetter && item.newsLetter.newsMediaUrl) {
                    item.newsLetter.newsMediaUrl = `${basePath}${item.newsLetter.newsMediaUrl}`;
                }
            });

            return {
                data: queryLimit ? {
                    newsLettersList: savedNewsLetterData,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    newsLettersList: savedNewsLetterData,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async addToFavouriteNewsLetter(req, res) {
        const { newsLetterId } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const favouriteNewsLetter = await db.InstFavouriteNews.findOne({
                where: {
                    newsId: newsLetterId,
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                }
            });
            if (favouriteNewsLetter) {
                throw new CustomError(userApiResponses.newsLetter.NEWSLETTER_ALREADY_FAVOURITE, StatusCodes.BAD_REQUEST);
            }
            const addToFavourite = await db.InstFavouriteNews.create({
                newsId: newsLetterId,
                personId: getInstOrgUserData.userSeqId,
                orgId
            });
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

    async removeFromFavouriteNewsLetter(req, res) {
        const { newsLetterId } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            const favouriteNewsLetter = await db.InstFavouriteNews.findOne({
                where: {
                    newsId: newsLetterId,
                    orgId,
                    personId: getInstOrgUserData.userSeqId
                }
            });

            if (!favouriteNewsLetter) {
                throw new CustomError(userApiResponses.newsLetter.NEWSLETTER_ALREADY_REMOVED_FROM_FAVOURITE, StatusCodes.BAD_REQUEST);
            }

            await db.InstFavouriteNews.destroy({
                where: {
                    favoriteNewsId: favouriteNewsLetter.favoriteNewsId
                }
            });
            return true;

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getFavouriteNewsLetter(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const { page = 1, limit = 10, type = "pagination" } = req.query;
        const isPagination = type === "pagination";
        const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
        const queryLimit = isPagination ? parseInt(limit) : undefined;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const userId = getInstOrgUserData.userSeqId;
            const { rows: favouriteNewsLetter, count: total } = await db.InstFavouriteNews.findAndCountAll({
                where: {
                    personId: userId,
                    orgId,
                },
                attributes: ['newsId'],
                include: [
                    {
                        model: db.InstNewsLetter,
                        as: 'newsLetter',
                        required: true,
                    }
                ],
                order: [['createdAt', 'DESC']],
                limit: queryLimit,
                offset
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            let favouriteNewsLetterData = favouriteNewsLetter;
            favouriteNewsLetterData.forEach((item) => {
                if (item.newsLetter && item.newsLetter.newsMediaUrl) {
                    item.newsLetter.newsMediaUrl = `${basePath}${item.newsLetter.newsMediaUrl}`;
                }
            });

            if (!favouriteNewsLetter) {
                throw new CustomError(userApiResponses.newsLetter.NO_FAVOURITE_NEWSLETTER_FOUND, StatusCodes.BAD_REQUEST);
            }
            return {
                data: queryLimit ? {
                    newsLettersList: favouriteNewsLetter,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    newsLettersList: favouriteNewsLetter,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async addCommentToNewsLetter(req, res) {
        const { newsLetterId, comment } = req.body;
        const { orgId, personId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, isApproved: true, isActive: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });
            const addedComment = await db.InstNewsLetterComment.create({
                newsletterId: newsLetterId,
                comment,
                orgId,
                personId: getInstOrgUserData.userSeqId
            });
            if (!addedComment) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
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

    async getNewsLetterComments(req, res) {
        const { newsLetterId } = req.query;
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, type = "pagination" } = req.query;
        const isPagination = type === "pagination";
        const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
        const queryLimit = isPagination ? parseInt(limit) : undefined;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, isApproved: true, isActive: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }
            const isCollege = organisationExist.orgType === 'college';

            const { rows: comments, count: total } = await db.InstNewsLetterComment.findAndCountAll({
                where: { newsLetterId },
                include: [
                    {
                        model: isCollege ? db.InstCollegeUser : db.InstOrgUser,
                        as: isCollege ? 'collegeUser' : 'orgUser',
                        attributes: ['personId', 'userSeqId', 'profileUrl', 'orgId'],
                    }
                ],
                order: [['createdAt', 'DESC']],
                limit: queryLimit,
                offset
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            const commentsData = await Promise.all(comments.map(async (commentInstance) => {
                const comment = commentInstance.toJSON();
                const userData = isCollege ? comment.collegeUser : comment.orgUser;

                if (userData?.personId) {
                    const appUser = await AppUser.findOne({
                        where: { personId: userData.personId },
                        attributes: ['personId', 'firstName', 'lastName', 'linkedinProfileUrl']
                    });

                    userData.appUser = appUser ? appUser.toJSON() : null;
                } else {
                    userData.appUser = null;
                }

                if (userData?.profileUrl) {
                    userData.profileUrl = `${basePath}${userData.profileUrl}`;
                }

                return comment;
            }));

            if (!commentsData) {
                throw new CustomError(userApiResponses.newsLetter.NO_COMMENT_FOUND, StatusCodes.BAD_REQUEST);
            }
            return {
                data: queryLimit ? {
                    commentsList: commentsData,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    commentsList: commentsData,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },
}

module.exports = newsLetterServices;
