
import { UserRole } from "../../models";
const CustomError = require('../../utils/customError');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { Op } = require("sequelize");

const commonApiServices = {
    async getRoles(req, res) {
        let { orgId } = req.loggedInUser;
        const roles = await UserRole.findAll({
            where: { orgId: orgId || { [Op.is]: null } }
        })

        return {
            data: roles
        }
    }
}

module.exports = commonApiServices;