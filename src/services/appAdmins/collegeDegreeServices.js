import { RefCollegeDegree } from "../../models";
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { Op } = require("sequelize");

const collegeDegreeServices = {
    async createDegreeTitle(req, res) {
        const { name } = req.body;

        let isDegreeTitleExist = await RefCollegeDegree.findOne({ where: { degreeName: name } });
        if (isDegreeTitleExist) {
            throw new CustomError(adminAPIResponse.colgDegree.DEGREE_EXIST, StatusCodes.CONFLICT);
        }

        const createdDegreeData = await RefCollegeDegree.create({ degreeName: name });
        if (!createdDegreeData) {
            throw new CustomError(adminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
        }

        return {
            data: { degree: createdDegreeData }
        }
    },

    async editDegreeTitle(req, res) {
        const { degreeId, name } = req.body

        const degreeData = await RefCollegeDegree.findByPk(degreeId);
        if (!degreeData) {
            throw new CustomError(adminAPIResponse.colgDegree.INVALID_DEGREE_ID, StatusCodes.BAD_REQUEST);
        }

        const duplicateDegree = await RefCollegeDegree.findOne({
            where: {
                degreeName: name,
                degreeId: { [Op.ne]: degreeId },
            },
        });
        if (duplicateDegree) {
            throw new CustomError(adminAPIResponse.colgDegree.DEGREE_EXIST, StatusCodes.CONFLICT);
        }

        degreeData.name = name;
        await degreeData.save();
        return {
            data: { degree: degreeData }
        }
    },

    async getDegreeTitles(req, res) {
        const { page = 1, limit = 10, search = "" } = req.query;
        const offset = (page - 1) * limit;

        const searchCondition = search ? {
            degreeName: {
                [Op.like]: `%${search}%`,
            },
        } : {};

        const { rows: degrees, count: total } = await RefCollegeDegree.findAndCountAll({
            where: searchCondition,
            limit: parseInt(limit),
            offset: parseInt(offset),
        });

        return {
            data: {
                degreesList: degrees,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: Number(page),
            }
        }
    }

}

module.exports = collegeDegreeServices;