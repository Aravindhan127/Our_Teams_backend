const CustomError = require('../../utils/customError');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { Op, Sequelize, DataTypes } = require("sequelize");

const collegeDegreeServices = {
    async createDegreeTitle(req, res) {
        const { orgId } = req.loggedInUser;
        const { name, deptId } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            let isDepartmentExist = await db.InstCollegeDepartment.findOne({ where: { deptId, orgId } });
            if (!isDepartmentExist) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.INVALID_DEPARTMENT_ID, StatusCodes.CONFLICT);
            }

            let isDegreeTitleExist = await db.InstCollegeDegree.findOne({ where: { degreeName: name, orgId, deptId } });
            if (isDegreeTitleExist) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.DEGREE_EXIST, StatusCodes.CONFLICT);
            }

            const createdDegreeData = await db.InstCollegeDegree.create({ degreeName: name, orgId, deptId });
            if (!createdDegreeData) {
                throw new CustomError(orgAdminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
            }

            return {
                data: { degree: createdDegreeData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async editDegreeTitle(req, res) {
        const { orgId } = req.loggedInUser;
        const { degreeId, name, deptId } = req.body

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let isDepartmentExist = await db.InstCollegeDepartment.findOne({ where: { deptId, orgId } });
            if (!isDepartmentExist) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.INVALID_DEPARTMENT_ID, StatusCodes.CONFLICT);
            }

            const degreeData = await db.InstCollegeDegree.findOne({ where: { degreeId, orgId } });
            if (!degreeData) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.INVALID_DEGREE_ID, StatusCodes.BAD_REQUEST);
            }

            const duplicateDegree = await db.InstCollegeDegree.findOne({
                where: {
                    degreeName: name,
                    degreeId: { [Op.ne]: degreeId },
                    orgId: orgId,
                    deptId
                },
            });
            if (duplicateDegree) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.DEGREE_EXIST, StatusCodes.CONFLICT);
            }

            degreeData.degreeName = name;
            degreeData.deptId = deptId;
            await degreeData.save();
            return {
                data: { degree: degreeData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteDegreeTitle(req, res) {
        const { orgId } = req.loggedInUser;
        const { degreeId } = req.query

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const degreeData = await db.InstCollegeDegree.findOne({ where: { degreeId, orgId } });
            if (!degreeData) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.INVALID_DEGREE_ID, StatusCodes.BAD_REQUEST);
            }

            const degreeAssignToUser = await db.InstCollegeUser.count({
                where: {
                    degreeId: degreeId,
                    orgId: orgId,
                },
            });
            if (degreeAssignToUser > 0) {
                throw new CustomError(orgAdminAPIResponse.colgDegree.DEGREE_USED, StatusCodes.CONFLICT);
            }

            await db.InstCollegeDegree.destroy({ where: { degreeId, orgId } });
            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getDegreeTitles(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", type = "pagination", deptId } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const isPagination = type === "pagination";
            const offset = isPagination ? (page - 1) * parseInt(limit) : undefined;
            const queryLimit = isPagination ? parseInt(limit) : undefined;

            const searchCondition = {
                ...(search && {
                    degreeName: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                orgId: orgId,
                ...(deptId && { deptId }),
            };

            const { rows: degrees, count: total } = await db.InstCollegeDegree.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset
            });

            return {
                data: queryLimit ? {
                    degreesList: degrees,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    degreesList: degrees,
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

module.exports = collegeDegreeServices;