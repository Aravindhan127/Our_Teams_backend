import {
    InstOrgChapter,
    InstCollegeUser,
    InstOrgUser
} from "../../models";
const CustomError = require('../../utils/customError');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { Op } = require("sequelize");
const { adminAPIResponse } = require("../../constant/adminAPIResponse");

const collegeDepartmentServices = {
    async createOrgChapter(req, res) {
        const { orgId } = req.loggedInUser;
        const { chapterName, location, yearEstablished } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let isRecordExist = await db.InstOrgChapter.findOne({ where: { chapterName, orgId } });
            if (isRecordExist) {
                throw new CustomError(orgAdminAPIResponse.orgChapter.ORG_CHAPTER_EXIST, StatusCodes.CONFLICT);
            }

            const createdDeptData = await db.InstOrgChapter.create({ chapterName, location, yearEstablished, orgId });
            if (!createdDeptData) {
                throw new CustomError(orgAdminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
            }

            return {
                data: { department: createdDeptData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async activeDeactiveOrgChapter(req, res) {
        const { orgId } = req.loggedInUser;
        const { chapterId } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let isRecordExist = await db.InstOrgChapter.findOne({ where: { chapterId, orgId } });
            if (!isRecordExist) {
                throw new CustomError(orgAdminAPIResponse.orgChapter.INVALID_ORG_CHAPTER_ID, StatusCodes.CONFLICT);
            }

            isRecordExist.isActive = !isRecordExist.isActive;
            await isRecordExist.save();
            return {
                data: { isActive: !isRecordExist.isActive }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteOrgChapter(req, res) {
        const { orgId, orgType } = req.loggedInUser;
        const { chapterId } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let isRecordExist = await db.InstOrgChapter.findOne({ where: { chapterId, orgId } });
            if (!isRecordExist) {
                throw new CustomError(orgAdminAPIResponse.orgChapter.INVALID_ORG_CHAPTER_ID, StatusCodes.CONFLICT);
            }

            const userCount = orgType === "organisation"
                ? await db.InstOrgUser.count({ where: { chapterId, orgId } })
                : await db.InstCollegeUser.count({ where: { chapterId, orgId } });

            if (userCount > 0) {
                throw new CustomError(orgAdminAPIResponse.orgChapter.CHAPTER_IN_USED, StatusCodes.BAD_REQUEST);
            }

            await db.InstOrgChapter.destroy({ where: { chapterId, orgId } });
            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async editOrgChapter(req, res) {
        const { orgId } = req.loggedInUser;
        const { chapterId, chapterName, location, yearEstablished } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let isRecordExist = await db.InstOrgChapter.findOne({ where: { chapterId, orgId } });
            if (!isRecordExist) {
                throw new CustomError(orgAdminAPIResponse.orgChapter.INVALID_ORG_CHAPTER_ID, StatusCodes.CONFLICT);
            }

            const duplicateDegree = await db.InstOrgChapter.findOne({
                where: {
                    yearEstablished,
                    chapterId: { [Op.ne]: chapterId },
                    orgId,
                    chapterName,
                },
            });
            if (duplicateDegree) {
                throw new CustomError(adminAPIResponse.orgChapter.ORG_CHAPTER_EXIST, StatusCodes.CONFLICT);
            }

            isRecordExist.chapterName = chapterName;
            isRecordExist.location = location;
            isRecordExist.yearEstablished = yearEstablished;
            await isRecordExist.save();
            return {
                data: { department: isRecordExist }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getOrgChapters(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", type = "pagination" } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const isPagination = type === "pagination";
            const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
            const queryLimit = isPagination ? parseInt(limit) : undefined;

            const searchCondition = {
                ...(search && {
                    [Op.or]: [
                        { chapterName: { [Op.like]: `%${search}%` } },
                        { location: { [Op.like]: `%${search}%` } },
                    ],
                }),
                orgId: orgId
            };

            const { rows: chapters, count: total } = await db.InstOrgChapter.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
            });

            return {
                data: queryLimit ? {
                    chapters: chapters,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    chapters: chapters,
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

module.exports = collegeDepartmentServices;