const { Op } = require('sequelize');
const { uploadDir } = require('../../constant');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const CustomError = require('../../utils/customError');
const {
    OrgDetail,
} = require('../../models');
const { pushNotifications } = require('../../helpers/push-notification');

const newsLetterServices = {

    addNewsLetter: async (req, res, next) => {
        const { orgId, orgType } = req.loggedInUser;
        const { title, content, category, author } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            let orgData = await OrgDetail.findOne({ where: { orgId } });
            let newsLetterMedia = await upload_file(req, res, next, "newMedia", uploadDir.NEWSLETTER_DIR);
            if (!newsLetterMedia) {
                throw new CustomError(orgAdminAPIResponse.newsLetter.NEWSLETTER_MEDIA_UPLOAD_FAILED, StatusCodes.BAD_REQUEST);
            }
            const finalNewsLetterMedia = newsLetterMedia ? uploadDir.NEWSLETTER_DIR + "/" + newsLetterMedia : null;
            const createdNewsletterData = await db.InstNewsLetter.create({
                title,
                content,
                category,
                author,
                newsMediaUrl: finalNewsLetterMedia,
                // upload: newsLetterMedia,
                orgId
            });

            let validUsers = orgType == 'college' ? await db.InstCollegeUser.findAll({
                where: { status: 'accepted', isNewsNotificationAllowed: true }
            }) : await db.InstOrgUser.findAll({
                where: { status: 'accepted', isNewsNotificationAllowed: true }
            });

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
                await pushNotifications(
                    deviceTokens,
                    'Latest news',
                    orgData.orgName + ' has been published updated news.', { campaignId: createdNewsletterData.newsletterId });
            }

            if (!createdNewsletterData) {
                throw new CustomError(orgAdminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
            }
            return {
                data: { newsLetter: createdNewsletterData }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    getNewsLetters: async (req, res) => {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", type = "pagination", newsLetterId } = req.query;
        const isPagination = type === "pagination";
        const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
        const queryLimit = isPagination ? parseInt(limit) : undefined;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            if (newsLetterId) {
                const newsletterData = await db.InstNewsLetter.findOne({
                    where: {
                        newsletterId: newsLetterId,
                        orgId
                    }
                });
                if (!newsletterData) {
                    throw new CustomError(orgAdminAPIResponse.newsLetter.INVALID_NEWSLETTER_ID, StatusCodes.BAD_REQUEST);
                }
            }
            const searchCondition = {
                ...(search && {
                    title: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                ...(orgId && { orgId: orgId }),
                ...(newsLetterId && { newsletterId: newsLetterId }),
            };

            const { rows: newsLetters, count: total } = await db.InstNewsLetter.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            let newsLettersData = newsLetters;
            newsLettersData = newsLettersData.map((item) => ({
                ...item.toJSON(),
                newsMediaUrl: item.newsMediaUrl ? basePath + item.newsMediaUrl : null,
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
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    editNewsLetter: async (req, res, next) => {
        const { title, content, category, author, newsLetterId } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const newsletterData = await db.InstNewsLetter.findOne({ where: { newsletterId: newsLetterId } });
            if (!newsletterData) {
                throw new CustomError(orgAdminAPIResponse.newsLetter.INVALID_NEWSLETTER_ID, StatusCodes.BAD_REQUEST);
            }
            const finalMedia = await handleFileEdit(req, res, next, "newMedia", uploadDir.APP_USER_PROFILE_IMAGE, newsletterData.newsMediaUrl);
            const updateValues = {
                title,
                content,
                category,
                author,
            };
            if (finalMedia != newsletterData.newsMediaUrl) {
                updateValues.newsMediaUrl = uploadDir.NEWSLETTER_DIR + "/" + finalMedia;
                updateValues.upload = finalMedia
            }
            await db.InstNewsLetter.update(updateValues, {
                where: {
                    newsletterId: newsLetterId
                },
            });

            const updatedData = await db.InstNewsLetter.findOne({ where: { newsletterId: newsLetterId } });

            return {
                data: { newsLetter: updatedData }
            }

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    deleteNewsLetter: async (req, res) => {
        const { newsLetterId } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const newsletterData = await db.InstNewsLetter.findOne({ where: { newsletterId: newsLetterId } });
            if (!newsletterData) {
                throw new CustomError(orgAdminAPIResponse.newsLetter.INVALID_NEWSLETTER_ID, StatusCodes.BAD_REQUEST);
            }

            await db.InstNewsLetter.destroy({ where: { newsletterId: newsLetterId } });
            return true;

        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    }
}

module.exports = newsLetterServices;

const handleFileEdit = async (req, res, next, fieldname, folderName, existingFile) => {
    const file = req.files?.find(file => file.fieldname === fieldname);
    if (file) {
        const fileName = await upload_file(req, res, next, fieldname, folderName);
        if (!fileName) throw new Error(`Please upload a valid ${fieldname}`);

        // Delete the old file
        if (existingFile) await delete_file(existingFile);

        return fileName;
    }
    return existingFile;
};