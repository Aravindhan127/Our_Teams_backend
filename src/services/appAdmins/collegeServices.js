
const CustomError = require('../../utils/customError');
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
import { OrgDetail, InstCollegeProgram, InstCollegeUser, OrgAdmin, RefFilterType, RefFilterLocation, InstCollegeDepartment } from "../../models";
const { hashPassword, generatePassword } = require("../../utils/passwordBcrypt");
const { uploadDir, sendEmailSubject } = require('../../constant');
const createCollegeDatabase = require('../../helpers/create-college-db');
const { Op } = require("sequelize");
const processString = (str) => str ? str.trim().toLowerCase() : str;
const { sequelize } = require('../../models');
const { Sequelize } = require('sequelize');

const collegeServices = {

    async createCollege(req, res, next) {
        const transaction = await sequelize.transaction();
        try {
            let payload = req.body;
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
            //     throw new CustomError(adminAPIResponse.college.LOGO_FILE_REQUIRED, StatusCodes.BAD_REQUEST);
            // }

            // if (!req.files || !req.files.find(file => file.fieldname === 'brandingFile')) {
            //     throw new CustomError(adminAPIResponse.college.BRANDING_FILE_REQUIRED, StatusCodes.BAD_REQUEST);
            // }
            if (!payload.yearEstablished)
                delete payload.yearEstablished;

            const isCollegeExist = await OrgDetail.findOne({
                where: { orgEmail: payload.orgEmail }
            });

            if (isCollegeExist) {
                throw new CustomError(adminAPIResponse.college.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);
            }

            let password = generatePassword();
            payload.password = await hashPassword(password);

            let logoName = await upload_file(req, res, next, "logo", uploadDir.COLLEGE_LOGO_DIR);
            // if (logoName == false) throw new CustomError(adminAPIResponse.college.PLEASE_UPLOAD_LOGO_FILE, StatusCodes.BAD_REQUEST);
            const final_logoName = logoName ? uploadDir.COLLEGE_LOGO_DIR + "/" + logoName : null;
            payload.logo = final_logoName;

            let brandingFileName = await upload_file(req, res, next, "brandingFile", uploadDir.COLLEGE_BRANDING_FILE_DIR);
            // if (brandingFileName == false) throw new CustomError(adminAPIResponse.college.PLEASE_UPLOAD_BRANDING_FILE, StatusCodes.BAD_REQUEST);
            const final_brandingFileName = brandingFileName ? uploadDir.COLLEGE_BRANDING_FILE_DIR + "/" + brandingFileName : null;
            payload.brandingFile = final_brandingFileName;

            // let normalizedCollegeName = (payload.orgName).trim().replace(/\s+/g, '_').toLowerCase();
            // const timestamp = Date.now();
            // const databaseName = `${normalizedCollegeName}_${timestamp}_db`;
            // payload.databaseName = databaseName;
            payload.orgType = 'college';
            const createdCollegeData = await OrgDetail.create(payload, { transaction });
            // create program name with code
            var collegeProgram = payload.collegePrograms || [];
            const programsWithCollegeId = collegeProgram.map((program) => ({
                ...program,
                collegeId: createdCollegeData.dataValues.orgId,
            }));
            await InstCollegeProgram.bulkCreate(programsWithCollegeId, { transaction });

            await RefFilterType.findOrCreate({
                where: { filterCategory: 'college', filterValue: payload.orgName.trim() },
                defaults: { filterCategory: 'college', filterValue: payload.orgName.trim() },
                transaction
            });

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

            await OrgAdmin.create({
                firstName: payload.adminFirstName,
                lastName: payload.adminLastName,
                orgId: createdCollegeData.dataValues.orgId,
                roleId: null,
                userEmail: payload.orgEmail,
                password: payload.password,
            }, transaction);

            await transaction.commit();
            const collegeData = await this.getCollegeDetails(req, createdCollegeData.dataValues.orgId);

            const mail_html = await getMailTemplate('send-login-invitation.ejs', {
                adminName: payload.adminFirstName + ' ' + payload.adminLastName,
                dashboardUrl: process.env.FRONTEND_BASE_URL_FOR_RESET_SUB_ADMIN,
                email: payload.orgEmail,
                appName: payload.orgName,
                password: password,
                logoUrl: collegeData.logo
            });
            sendMail(email, sendEmailSubject.SEND_WELCOME_MAIL_TO_COLLEGE, mail_html);
            // await createCollegeDatabase(databaseName);

            return {
                data: { collegeData }
            };
        } catch (error) {
            await transaction.rollback();
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        }
    },

    async getCollegeDetails(req, collegeId) {
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;

        const college = await OrgDetail.findOne({
            where: { orgId: collegeId },
            orgType: 'college',
            include: [
                {
                    model: InstCollegeDepartment,
                    as: 'collegePrograms'
                }
            ],
        });

        if (!college) {
            throw new CustomError(adminAPIResponse.college.COLLEGE_NOT_FOUND, StatusCodes.NOT_FOUND);
        }
        college.logo = college.logo ? `${baseUrl}/${college.logo}` : null;
        college.brandingFile = college.brandingFile ? `${baseUrl}/${college.brandingFile}` : null;
        college.totalAlumniCount = await InstCollegeUser.count({ where: { orgId: collegeId } });
        college.programCount = await InstCollegeDepartment.count({ where: { orgId: collegeId } });

        return college;
    },

    async editCollege(req, res, next) {
        let payload = { ...req.body, isCompletedProfile: true };
        for (const key in payload) {
            if (Object.prototype.hasOwnProperty.call(payload, key) && payload[key] === 'null') {
                payload[key] = null;
            }
        }

        const isCollegeExist = await OrgDetail.findByPk(payload.collegeId);
        if (!isCollegeExist) {
            throw new CustomError(adminAPIResponse.college.COLLEGE_ID_INVALID, StatusCodes.BAD_REQUEST);
        }

        if (!payload.yearEstablished)
            delete payload.yearEstablished;

        payload.logo = await handleFileEdit(req, res, next, "logo", uploadDir.COLLEGE_LOGO_DIR, isCollegeExist.dataValues.logo);
        payload.brandingFile = await handleFileEdit(req, res, next, "brandingFile", uploadDir.COLLEGE_BRANDING_FILE_DIR, isCollegeExist.dataValues.brandingFile);

        await OrgDetail.update(payload, {
            where: { orgId: payload.collegeId }
        });

        const processedCity = payload.city ? processString(payload.city) : null;
        const processedState = payload.state ? processString(payload.state) : null;
        const processedCountry = payload.country ? processString(payload.country) : null;

        if (processedCity && processedState && processedCountry) {
            await RefFilterLocation.findOrCreate({
                where: { city: processedCity, state: processedState, country: processedCountry },
                defaults: { city: processedCity, state: processedState, country: processedCountry },
            });
        }

        var collegeProgram = payload.collegePrograms || [];
        await syncCollegePrograms(payload.collegeId, collegeProgram);

        const collegeData = await this.getCollegeDetails(req, payload.collegeId);
        return {
            data: { collegeData }
        };

    },

    activeDeactiveCollege: async (req, res) => {
        const { collegeId } = req.body;

        const collegeData = await OrgDetail.findOne({
            where: {
                orgId: collegeId,
                orgType: 'college'
            }
        });
        if (!collegeData) {
            throw new CustomError(adminAPIResponse.college.COLLEGE_NOT_FOUND, StatusCodes.NOT_FOUND);
        }

        collegeData.isActive = !collegeData.isActive;
        await collegeData.save();

        return {
            data: {
                collegeData: collegeData
            }
        };

    },

    acceptOrg: async (req, res) => {
        const { orgId } = req.body;
        const orgData = await OrgDetail.findOne({
            where: {
                orgId: orgId,
                // isCompletedProfile: true
            }
        });
        if (!orgData) {
            throw new CustomError(adminAPIResponse.org.INVALID_ORG_ID, StatusCodes.NOT_FOUND);
        }

        let normalizedCollegeName = (orgData.orgName).trim().replace(/\s+/g, '_').toLowerCase();
        const timestamp = Date.now();
        const databaseName = `${normalizedCollegeName}_${timestamp}_db`;
        orgData.databaseName = orgData.isExternalDbExist ? orgData.databaseName : databaseName;
        orgData.isApproved = true;
        orgData.isRejected = false;
        orgData.rejectNotes = null;
        await orgData.save();

        const getAdminData = await OrgAdmin.findAll({
            where: {
                ...(orgId && { orgId })
            }
        });

        for (const admin of getAdminData) {
            const mail_html = await getMailTemplate('org-request-approval.ejs', {
                userName: admin.firstName + ' ' + admin.lastName,
                orgName: orgData.orgName,
            });
            sendMail(admin.userEmail, sendEmailSubject.APPROVE_ORG_REQUEST, mail_html);
        }
        await createCollegeDatabase(databaseName, orgData);

        return {
            data: {
                orgData: orgData
            }
        };
    },

    rejectOrg: async (req, res) => {
        const { orgId, rejectNotes } = req.body;
        const orgData = await OrgDetail.findOne({
            where: {
                orgId: orgId,
                // isCompletedProfile: true
            }
        });
        if (!orgData) {
            throw new CustomError(adminAPIResponse.org.INVALID_ORG_ID, StatusCodes.NOT_FOUND);
        }

        orgData.isRejected = true;
        orgData.isApproved = false;
        orgData.rejectNotes = rejectNotes;
        await orgData.save();

        const getAdminData = await OrgAdmin.findAll({
            where: {
                ...(orgId && { orgId })
            }
        });

        for (const admin of getAdminData) {
            const mail_html = await getMailTemplate('org-request-reject.ejs', {
                userName: admin.firstName + ' ' + admin.lastName,
                orgName: orgData.orgName,
                rejectionNote: rejectNotes
            });
            sendMail(admin.userEmail, sendEmailSubject.APPROVE_ORG_REQUEST, mail_html);
        }

        return {
            data: {
                orgData: orgData
            }
        };
    },

    async getColleges(req, res) {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;

        const whereConditions = {
            ...(search && {
                [Op.or]: [
                    { orgName: { [Op.like]: `%${search}%` } },
                    { orgEmail: { [Op.like]: `%${search}%` } },
                    { contactNumber: { [Op.like]: `%${search}%` } },
                ],
            }),
            orgType: 'college'
        };

        const { rows: colleges, count: total } = await OrgDetail.findAndCountAll({
            where: whereConditions,
            offset,
            limit: Number(limit),
            attributes: { exclude: ['password'] },
            // include: [
            //     {
            //         model: InstCollegeDepartment,
            //         as: 'collegePrograms',
            //     },
            // ],
            order: [['orgId', 'DESC']]
        });

        const mappedColleges = await Promise.all(
            colleges.map(async (college) => {
                const collegeData = college.toJSON();
                return {
                    ...collegeData,
                    totalAlumniCount: await InstCollegeUser.count({ where: { orgId: collegeData.orgId } }),
                    programCount: await InstCollegeDepartment.count({ where: { orgId: collegeData.orgId } }),
                    logo: collegeData.logo ? `${baseUrl}/${collegeData.logo}` : null,
                    brandingFile: collegeData.brandingFile ? `${baseUrl}/${collegeData.brandingFile}` : null,
                };
            })
        );

        return {
            colleges: mappedColleges,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page),
        };
    },
}

module.exports = collegeServices;

//////////////////////////////////////////////////////////////
const handleFileEdit = async (req, res, next, fieldname, folderName, existingFile) => {
    const file = req.files?.find(file => file.fieldname === fieldname);
    if (file) {
        const fileName = await upload_file(req, res, next, fieldname, folderName);
        if (!fileName) throw new Error(`Please upload a valid ${fieldname}`);

        // Delete the old file
        if (existingFile) await delete_file(existingFile);

        return `${folderName}/${fileName}`;
    }
    return existingFile;
};

const syncCollegePrograms = async (orgId, programs) => {
    const existingRecords = await InstCollegeProgram.findAll({
        where: { collegeId: orgId }
    });

    const existingRecordsMap = new Map(
        existingRecords.map((record) => [record.programCode, record])
    );

    const newProgramCodes = new Set();
    for (const item of programs) {
        newProgramCodes.add(item.programCode);

        if (existingRecordsMap.has(item.programCode)) {
            const existingRecord = existingRecordsMap.get(item.programCode);
            await existingRecord.update(item);
        } else {
            item.collegeId = orgId;
            await InstCollegeProgram.create(item);
        }
    }

    for (const [programCode, record] of existingRecordsMap.entries()) {
        if (!newProgramCodes.has(programCode)) {
            await record.destroy();
        }
    }
}