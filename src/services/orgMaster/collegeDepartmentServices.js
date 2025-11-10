const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { Op, Sequelize } = require("sequelize");

const collegeDepartmentServices = {
    async createDepartment(req, res) {
        const { orgId } = req.loggedInUser;
        const { name } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            let isDeptTitleExist = await db.InstCollegeDepartment.findOne({ where: { deptName: name, orgId } });
            if (isDeptTitleExist) {
                throw new CustomError(adminAPIResponse.colgDepartment.DEPARTMENT_EXIST, StatusCodes.CONFLICT);
            }

            const createdDeptData = await db.InstCollegeDepartment.create({ deptName: name, orgId });
            if (!createdDeptData) {
                throw new CustomError(adminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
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

    async editDepartment(req, res) {
        const { deptId, name } = req.body
        const { orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const deptData = await db.InstCollegeDepartment.findOne({ where: { deptId, orgId } });
            if (!deptData) {
                throw new CustomError(adminAPIResponse.colgDepartment.INVALID_DEPARTMENT_ID, StatusCodes.BAD_REQUEST);
            }

            const duplicateDegree = await db.InstCollegeDepartment.findOne({
                where: {
                    deptName: name,
                    deptId: { [Op.ne]: deptId },
                    orgId,
                },
            });
            if (duplicateDegree) {
                throw new CustomError(adminAPIResponse.colgDepartment.DEPARTMENT_EXIST, StatusCodes.CONFLICT);
            }

            deptData.deptName = name;
            await deptData.save();
            return {
                data: { department: deptData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async deleteDepartment(req, res) {
        const { orgId } = req.loggedInUser;
        const { deptId } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const deptData = await db.InstCollegeDepartment.findOne({ where: { deptId, orgId } });
            if (!deptData) {
                throw new CustomError(adminAPIResponse.colgDepartment.INVALID_DEPARTMENT_ID, StatusCodes.BAD_REQUEST);
            }

            const degreeData = await db.InstCollegeDegree.count({ where: { deptId } });
            if (degreeData > 0) {
                throw new CustomError(orgAdminAPIResponse.colgDepartment.DEPARTMENT_IN_USED, StatusCodes.BAD_REQUEST);
            }

            const deptAssignToUser = await db.InstCollegeUser.count({
                where: {
                    deptId: deptId,
                    orgId: orgId,
                },
            });
            if (deptAssignToUser > 0) {
                throw new CustomError(orgAdminAPIResponse.colgDepartment.DEPARTMENT_IN_USED, StatusCodes.CONFLICT);
            }

            await db.InstCollegeDepartment.destroy({ where: { deptId, orgId } });
            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getDepartments(req, res) {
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
                    deptName: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                orgId: orgId,
            };

            const { rows: departments, count: total } = await db.InstCollegeDepartment.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
            });

            return {
                data: queryLimit ? {
                    departments: departments,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    departments: departments,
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