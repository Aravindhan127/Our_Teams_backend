import { RefCollegeDepartment } from "../../models";
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { Op } = require("sequelize");

const collegeDepartmentServices = {
    async createDepartment(req, res) {
        const { name } = req.body;

        let isDeptTitleExist = await RefCollegeDepartment.findOne({ where: { deptName: name } });
        if (isDeptTitleExist) {
            throw new CustomError(adminAPIResponse.colgDepartment.DEPARTMENT_EXIST, StatusCodes.CONFLICT);
        }

        const createdDeptData = await RefCollegeDepartment.create({ deptName: name });
        if (!createdDeptData) {
            throw new CustomError(adminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
        }

        return {
            data: { department: createdDeptData }
        }
    },

    async editDepartment(req, res) {
        const { deptId, name } = req.body

        const deptData = await RefCollegeDepartment.findByPk(deptId);
        if (!deptData) {
            throw new CustomError(adminAPIResponse.colgDepartment.INVALID_DEPARTMENT_ID, StatusCodes.BAD_REQUEST);
        }

        const duplicateDegree = await RefCollegeDepartment.findOne({
            where: {
                deptName: name,
                deptId: { [Op.ne]: deptId },
            },
        });
        if (duplicateDegree) {
            throw new CustomError(adminAPIResponse.colgDepartment.DEPARTMENT_EXIST, StatusCodes.CONFLICT);
        }

        deptData.name = name;
        await deptData.save();
        return {
            data: { department: deptData }
        }
    },

    async getDepartments(req, res) {
        const { page = 1, limit = 10, search = "" } = req.query;
        const offset = (page - 1) * limit;

        const searchCondition = search ? {
            deptName: {
                [Op.like]: `%${search}%`,
            },
        } : {};

        const { rows: departments, count: total } = await RefCollegeDepartment.findAndCountAll({
            where: searchCondition,
            limit: parseInt(limit),
            offset: parseInt(offset),
        });

        return {
            data: {
                departments: departments,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: Number(page),
            }
        }
    }

}

module.exports = collegeDepartmentServices;