import { OrgDetail, OrgAdmin, RefFilterLocation, InstOrgUser } from "../../models";
const { uuid } = require("unique-string-generator");
const { hashPassword, generatePassword } = require("../../utils/passwordBcrypt");
const { uploadDir, sendEmailSubject } = require('../../constant');
const path = require('path');
const ejs = require('ejs');
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
const { Op } = require("sequelize");
const processString = (str) => str ? str.trim().toLowerCase() : str;
const { sequelize } = require('../../models');
const { Sequelize } = require('sequelize');

const organisationServices = {
    async createOrganisation(req, res, next) {
        const transaction = await sequelize.transaction();
        console.log('payload', req.body)
        try {
            let payload = {
                ...req.body,
                orgType: 'organisation',
                orgCode: await generateUniqueCode()
            };
            let email = payload.orgEmail;
            if (payload.isExternalDbExist) {

                const isExternalDbExist = await OrgDetail.findAll({
                    where: {
                        databaseName: payload.databaseName,
                        dbUserName: payload.dbUserName,
                        dbPassword: payload.dbPassword,
                        dbHostName: payload.dbHostName
                    }
                });

                if (isExternalDbExist.length > 0) {
                    throw new CustomError(adminAPIResponse.college.DATABASE_IS_USED, StatusCodes.BAD_REQUEST);
                }

                const sequelizeMultiDB = new Sequelize(
                    payload.databaseName, payload.dbUserName, payload.dbPassword,
                    {
                        host: payload.dbHostName,
                        port: process.env.DB_PORT,
                        dialect: process.env.DB_DIALECT,
                        logging: false,
                        pool: {
                            max: 10,
                            min: 0,
                            acquire: 30000,
                            idle: 10000
                        }
                    }
                );

                try {
                    await sequelizeMultiDB.authenticate();
                    console.log('✅ Database credentials are valid.');
                    await sequelizeMultiDB.close(); // clean up connection
                } catch (error) {
                    console.error('❌ Unable to connect to the database:', error.message);
                    throw new CustomError(error.message, StatusCodes.BAD_REQUEST);
                }

            }

            for (const key in payload) {
                if (Object.prototype.hasOwnProperty.call(payload, key) && payload[key] === 'null') {
                    payload[key] = null;
                }
            }

            // if (!req.files || !req.files.find(file => file.fieldname === 'logo')) {
            //     throw new CustomError(adminAPIResponse.org.LOGO_FILE_IS_REQUIRED, StatusCodes.BAD_REQUEST);
            // }

            // if (!req.files || !req.files.find(file => file.fieldname === 'brandingFile')) {
            //     throw new CustomError(adminAPIResponse.org.BRANDING_FILE_IS_REQUIRED, StatusCodes.BAD_REQUEST);
            // }

            if (!payload.yearEstablished)
                delete payload.yearEstablished;

            const isOrgExist = await OrgDetail.findOne({ where: { orgEmail: payload.orgEmail } });
            if (isOrgExist) {
                throw new CustomError(adminAPIResponse.org.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);
            }

            let password = generatePassword();
            console.log('password', password)
            payload.password = await hashPassword(password);

            let logoName = await upload_file(req, res, next, "logo", uploadDir.ORGANISATION_LOGO_DIR);
            // if (logoName == false) throw new Error(adminAPIResponse.org.UPLOAD_LOGO_FILE);
            const final_logoName = logoName ? uploadDir.ORGANISATION_LOGO_DIR + "/" + logoName : null;
            payload.logo = final_logoName;

            let brandingFileName = await upload_file(req, res, next, "brandingFile", uploadDir.ORGANISATION_BRANDING_FILE_DIR);
            // if (brandingFileName == false) throw new Error(adminAPIResponse.org.UPLOAD_BRANDING_FILE);
            const final_brandingFileName = brandingFileName ? uploadDir.ORGANISATION_BRANDING_FILE_DIR + "/" + brandingFileName : null;
            payload.brandingFile = final_brandingFileName;

            let normalizedName = (payload.orgName).trim().replace(/\s+/g, '_').toLowerCase();
            const timestamp = Date.now();
            const databaseName = `${normalizedName}_${timestamp}_db`;
            // payload.databaseName = databaseName;

            let { isExternalDbExist, ...orgPayload } = payload;
            const createdOrganisationData = await OrgDetail.create(orgPayload, { transaction });

            delete createdOrganisationData.dataValues.password;

            await OrgAdmin.create({
                firstName: payload.adminFirstName,
                lastName: payload.adminLastName,
                orgId: createdOrganisationData.dataValues.orgId,
                userEmail: payload.orgEmail,
                password: payload.password,
            }, transaction)

            const processedCity = payload.city ? processString(payload.city) : null;
            const processedState = payload.state ? processString(payload.state) : null;
            const processedCountry = payload.country ? processString(payload.country) : null;

            if (processedCity && processedState && processedCountry) {
                await RefFilterLocation.findOrCreate({
                    where: { city: processedCity, state: processedState, country: processedCountry },
                    defaults: { city: processedCity, state: processedState, country: processedCountry },
                    transaction
                });
            }

            const mail_html = await getMailTemplate('send-login-invitation.ejs', {
                adminName: payload.adminFirstName + ' ' + payload.adminLastName,
                dashboardUrl: process.env.FRONTEND_BASE_URL_FOR_RESET_SUB_ADMIN,
                email: payload.orgEmail,
                appName: payload.orgName,
                password,
                logoUrl: createdOrganisationData.logo,
                orgCode: createdOrganisationData.orgCode,
            });
            sendMail(email, sendEmailSubject.SEND_WELCOME_MAIL_TO_ORGANISATION, mail_html);
            await transaction.commit();

            const organisationData = await organisationServices.getOrganisationDetails(req, createdOrganisationData.dataValues.orgId)
            return {
                data: { organisation: organisationData.data.organisation }
            }
        } catch (error) {
            await transaction.rollback();
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        }

    },

    async editOrganisation(req, res, next) {
        let payload = { ...req.body };
        for (const key in payload) {
            if (Object.prototype.hasOwnProperty.call(payload, key) && payload[key] === 'null') {
                payload[key] = null;
            }
        }

        const isOrganisationExist = await OrgDetail.findByPk(payload.organisationId);
        if (!isOrganisationExist) {
            throw new CustomError(adminAPIResponse.org.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
        }

        if (!payload.yearEstablished)
            delete payload.yearEstablished;

        payload.logo = await handleFileEdit(req, res, next, "logo", uploadDir.ORGANISATION_LOGO_DIR, isOrganisationExist.dataValues.logo);
        payload.brandingFile = await handleFileEdit(req, res, next, "brandingFile", uploadDir.ORGANISATION_BRANDING_FILE_DIR, isOrganisationExist.dataValues.brandingFile);

        await OrgDetail.update(payload, { where: { orgId: payload.organisationId } });
        const organisationData = await organisationServices.getOrganisationDetails(req, payload.organisationId)

        const processedCity = payload.city ? processString(payload.city) : null;
        const processedState = payload.state ? processString(payload.state) : null;
        const processedCountry = payload.country ? processString(payload.country) : null;

        if (processedCity && processedState && processedCountry) {
            await RefFilterLocation.findOrCreate({
                where: { city: processedCity, state: processedState, country: processedCountry },
                defaults: { city: processedCity, state: processedState, country: processedCountry },
            });
        }

        return {
            data: { organisation: organisationData.data.organisation }
        }
    },

    async getOrganisationDetails(req, organisationId = '') {
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
        const organisation = await OrgDetail.findOne({
            where: { orgId: organisationId },
        });

        if (!organisation)
            throw new CustomError(adminAPIResponse.org.ORG_NOT_FOUND, StatusCodes.BAD_REQUEST);

        organisation.logo = organisation.logo ? `${baseUrl}/${organisation.logo}` : null;
        organisation.brandingFile = organisation.brandingFile ? `${baseUrl}/${organisation.brandingFile}` : null;
        organisation.totalAlumniCount = await InstOrgUser.count({ where: { orgId: organisation.orgId } });

        return {
            data: { organisation: organisation.dataValues }
        }
    },

    async getOrganisations(req, res) {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;

        const whereConditions = {
            ...(search && {
                [Op.or]: [
                    { orgName: { [Op.like]: `%${search}%` } },
                    { orgEmail: { [Op.like]: `%${search}%` } },
                    { streetAddress: { [Op.like]: `%${search}%` } },
                ],
            }),
            orgType: "organisation",
        };

        const { rows: organisations, count: total } = await OrgDetail.findAndCountAll({
            where: whereConditions,
            offset: Number(offset) || 0,
            limit: Number(limit) || 10,
            attributes: { exclude: ['password'] },
            order: [['orgId', 'DESC']]
        });


        const mappedOrganisations = await Promise.all(
            organisations.map(async (organisation) => {
                const organisationData = organisation.toJSON();
                return {
                    ...organisationData,
                    totalAlumniCount: await InstOrgUser.count({ where: { orgId: organisationData.orgId } }),
                    logo: organisationData.logo ? `${baseUrl}/${organisationData.logo}` : null,
                    brandingFile: organisationData.brandingFile ? `${baseUrl}/${organisationData.brandingFile}` : null,
                };
            })
        );

        return {
            data: {
                organisationsData: mappedOrganisations,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: Number(page),
            },
        };
    },

    async activeDeactiveOrganisation(req, res) {
        const { organisationId } = req.body;
        const organisationData = await OrgDetail.findByPk(organisationId);
        if (!organisationData) {
            throw new CustomError(adminAPIResponse.org.ORG_NOT_FOUND, StatusCodes.NOT_FOUND);
        }

        organisationData.isActive = !organisationData.isActive;
        await organisationData.save();

        return {
            data: {
                organisationData: organisationData
            }
        };
    }
}

module.exports = organisationServices;


// Generate organisation code
async function generateUniqueCode() {
    let uniqueCode;
    let codeExists = true;

    while (codeExists) {
        uniqueCode = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        const organisation = await OrgDetail.findOne({
            where: { orgCode: uniqueCode },
        });

        if (!organisation) {
            codeExists = false;
        }
    }

    return uniqueCode;
}

const handleFileEdit = async (req, res, next, fieldname, folderName, existingFile) => {
    const file = req.files?.find(file => file.fieldname === fieldname);
    if (file) {
        const fileName = await upload_file(req, res, next, fieldname, folderName);
        if (!fileName) throw new Error(`Please upload a valid ${fieldname}`);

        if (existingFile) await delete_file(existingFile);

        return `${folderName}/${fileName}`;
    }
    return existingFile;
};