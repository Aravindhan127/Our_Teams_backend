import { OrgAdmin, UserRole } from "../../models";
const CustomError = require('../../utils/customError');
const { orgAdminAPIResponse } = require("../../constant/orgAdminAPIResponse");
const { verifyPassword, hashPassword, generatePassword } = require("../../utils/passwordBcrypt");
const { Op } = require("sequelize");
const { sendEmailSubject } = require('../../constant');

const orgSubAdminController = {
    async addAdmin(req, res) {
        const { orgId } = req.loggedInUser;
        const { roleId, userEmail, firstName, lastName } = req.body;

        const isRoleExist = await UserRole.findOne({
            where: { roleId, orgId }
        });
        if (!isRoleExist)
            throw new CustomError(orgAdminAPIResponse.subAdmin.INCORRECT_ROLE_ID, StatusCodes.NOT_FOUND);

        const isSubAdminExist = await OrgAdmin.findOne({
            where: { userEmail }
        });
        if (isSubAdminExist)
            throw new CustomError(orgAdminAPIResponse.subAdmin.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);

        let password = generatePassword();
        const generatedHashedPassword = await hashPassword(password);
        const adminData = await OrgAdmin.create({
            userEmail, firstName, lastName, roleId, password: generatedHashedPassword, orgId
        });

        const mail_html = await getMailTemplate('send-login-invitation.ejs', {
            adminName: firstName + ' ' + lastName,
            appName: process.env.APP_NAME,
            dashboardUrl: process.env.FRONTEND_BASE_URL_FOR_RESET_SUB_ADMIN,
            email: userEmail,
            password: password,
        });
        sendMail(userEmail, sendEmailSubject.SEND_WELCOME_MAIL_TO_SUB_ADMIN, mail_html);

        return {
            data: adminData
        }
    },

    async editAdmin(req, res) {
        const { orgId } = req.loggedInUser;
        const { roleId, userEmail, firstName, lastName, password, orgAdminId } = req.body;

        const [existingAdmin, isRoleExist] = await Promise.all([
            OrgAdmin.findOne({ where: { orgAdminId, orgId } }),
            UserRole.findOne({ where: { roleId, orgId } }),
        ]);

        if (!existingAdmin)
            throw new CustomError(orgAdminAPIResponse.subAdmin.ADMIN_NOT_FOUND, StatusCodes.NOT_FOUND);

        if (!isRoleExist)
            throw new CustomError(orgAdminAPIResponse.subAdmin.INCORRECT_ROLE_ID, StatusCodes.NOT_FOUND);

        if (userEmail && userEmail !== existingAdmin.userEmail) {
            const isEmailTaken = await OrgAdmin.findOne({
                where: { userEmail, orgId, orgAdminId: { [Op.ne]: orgAdminId } },
            });
            if (isEmailTaken)
                throw new CustomError(orgAdminAPIResponse.subAdmin.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);
        }

        let updatedPassword = existingAdmin.password;
        if (password) {
            updatedPassword = await hashPassword(password);
        }

        await existingAdmin.update({
            roleId: roleId || existingAdmin.roleId,
            userEmail: userEmail || existingAdmin.userEmail,
            firstName: firstName || existingAdmin.firstName,
            lastName: lastName || existingAdmin.lastName,
            password: updatedPassword,
        });

        return {
            data: { adminData: existingAdmin },
        };
    },

    async getAdmins(req, res) {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        const { orgAdminId, orgId } = req.loggedInUser;

        const whereConditions = {
            ...(search && {
                [Op.or]: [
                    { firstName: { [Op.like]: `%${search}%` } },
                    { lastName: { [Op.like]: `%${search}%` } },
                    { userEmail: { [Op.like]: `%${search}%` } },
                ],
            }),
            orgAdminId: {
                [Op.notIn]: [orgAdminId]
            },
            orgId: orgId
        };

        const { rows: admins, count: total } = await OrgAdmin.findAndCountAll({
            where: whereConditions,
            include: [
                {
                    model: UserRole, as: 'roles',
                    attributes: ['roleId', 'roleName'],
                },
            ],
            offset,
            limit: Number(limit),
            order: [['orgAdminId', 'DESC']],
        });

        return {
            admins: admins,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page),
        };

    },

    async activeDeactiveAdmin(req, res) {
        const { orgId } = req.loggedInUser;
        const { orgAdminId } = req.query;
        const admin = await OrgAdmin.findOne({
            where: { orgAdminId, orgId },
        });

        if (!admin)
            throw new CustomError(orgAdminAPIResponse.subAdmin.ADMIN_NOT_FOUND, StatusCodes.NOT_FOUND);

        const isActiveState = !admin.isActive;
        await admin.update({ isActive: isActiveState });

        return { data: { admin: admin.dataValues } };
    }

}

module.exports = orgSubAdminController;
