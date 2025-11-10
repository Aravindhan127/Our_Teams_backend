import { orgAdminAPIResponse } from "../../constant/orgAdminAPIResponse";
import {
    AppUserTemp,
    AppUser,
    RefFilterLocation,
    RefFilterType,
    UserAssociation,
    InstUserInvitation,
    OrgDetail
} from "../../models";
const CustomError = require('../../utils/customError');
const { Readable } = require('stream');
const csvParser = require('csv-parser');
const { hashPassword, generatePassword } = require("../../utils/passwordBcrypt");
const { sendEmailSubject } = require('../../constant');
const { Op } = require('sequelize');

const processString = (str) => str ? str.trim().toLowerCase() : (str || null);

const userInvitationServices = {
    async sendInvitation(req, res) {
        if (!req.files || req.files.length === 0) {
            throw new CustomError(orgAdminAPIResponse.userInvitation.NO_FILE_FOUND, StatusCodes.BAD_REQUEST);
        }
        const { orgId } = req.loggedInUser;
        const filePath = req.files[0];
        const bufferStream = new Readable();
        bufferStream.push(filePath.buffer);
        bufferStream.push(null);
        const results = [];
        const validUserTypes = ['student', 'faculty', 'alum'];

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            bufferStream
                .pipe(csvParser())
                .on('data', async (row) => {
                    const { firstName, lastName, userEmail, userType } = row;
                    if (
                        typeof firstName === 'string' &&
                        typeof lastName === 'string' &&
                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail) &&
                        validUserTypes.includes(userType)
                    ) {
                        const userExists = await AppUser.findOne({
                            where: { userEmail: userEmail },
                        });

                        const userAssociated = userExists && await UserAssociation.findOne({
                            where: {
                                personId: userExists.personId,
                                orgId: orgId,
                            }
                        });

                        if (!userExists) {
                            const duplicateData = await AppUserTemp.findOne({
                                where: { userEmail: userEmail, orgId },
                            });

                            let password = generatePassword();
                            password = await hashPassword(password);

                            let data;
                            if (!duplicateData) {
                                data = await AppUserTemp.create({
                                    firstName,
                                    lastName,
                                    userEmail,
                                    userType,
                                    password,
                                    orgId
                                })
                            } else {
                                data = await AppUserTemp.update(
                                    {
                                        firstName,
                                        lastName,
                                        userEmail,
                                        userType,
                                        password
                                    },
                                    {
                                        where: {
                                            userEmail: userEmail,
                                            orgId
                                        }
                                    })
                            }

                            const mail_html = await getMailTemplate('org-invitation-send-to-user.ejs', {
                                firstName: firstName,
                                lastName: lastName,
                            });
                            sendMail(userEmail, sendEmailSubject.SEND_WELCOME_MAIL_TO_COLLEGE, mail_html);

                            results.push(data);

                        } else if (userExists && !userAssociated) {
                            const duplicateData = await AppUserTemp.findOne({
                                where: { userEmail: userEmail, orgId },
                            });

                            let data;
                            if (!duplicateData) {
                                data = await AppUserTemp.create({
                                    firstName,
                                    lastName,
                                    userEmail,
                                    userType,
                                    orgId
                                })
                            } else {
                                data = await AppUserTemp.update(
                                    {
                                        firstName,
                                        lastName,
                                        userEmail,
                                        userType,
                                    },
                                    {
                                        where: {
                                            userEmail: userEmail,
                                            orgId
                                        }
                                    })
                            }

                            const mail_html = await getMailTemplate('org-invitation-send-to-user.ejs', {
                                firstName: firstName,
                                lastName: lastName,
                            });
                            sendMail(userEmail, sendEmailSubject.SEND_WELCOME_MAIL_TO_COLLEGE, mail_html);

                            results.push(data);
                        }
                    }
                });
            return true;
        } catch (error) {
            return true;
        } finally {
            // await sequelize.close();
        }
    },

    async sendInvitationToUser(req, res) {
        if (!req.files || req.files.length === 0) {
            throw new CustomError(orgAdminAPIResponse.userInvitation.NO_FILE_FOUND, StatusCodes.BAD_REQUEST);
        }
        const { orgId } = req.loggedInUser;
        const filePath = req.files[0];
        const bufferStream = new Readable();
        bufferStream.push(filePath.buffer);
        bufferStream.push(null);
        const results = [];
        const validUserTypes = ['student', 'faculty', 'alum'];

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            bufferStream
                .pipe(csvParser())
                .on('data', async (row) => {
                    const { firstName, lastName, userEmail, userType } = row;
                    if (
                        typeof firstName === 'string' &&
                        typeof lastName === 'string' &&
                        typeof userEmail === 'string'
                    ) {
                        // const userExists = await AppUser.findOne({
                        //     where: { userEmail: userEmail },
                        // });

                        // if (!userExists) {
                        const orgData = await OrgDetail.findOne({ where: { orgId } });
                        const duplicateData = await db.InstUserInvitation.findOne({
                            where: { userEmail: userEmail, orgId },
                        });

                        let password = generatePassword();
                        password = await hashPassword(password);

                        let data;
                        console.log("Duplicate Data: ", duplicateData);
                        if (!duplicateData) {
                            data = await db.InstUserInvitation.create({
                                firstName,
                                lastName,
                                userEmail,
                                userType,
                                password,
                                orgId
                            })
                        } else {
                            data = await db.InstUserInvitation.update(
                                {
                                    firstName,
                                    lastName,
                                    userEmail,
                                    userType,
                                    password
                                },
                                {
                                    where: {
                                        userEmail: userEmail,
                                        orgId
                                    }
                                })
                        }

                        if (req.body.isMailNotificationSend == 'true') {
                            const mail_html = await getMailTemplate('org-invitation-send-to-user.ejs', {
                                firstName: firstName,
                                lastName: lastName,
                                orgName: orgData.orgName
                            });
                            sendMail(userEmail, sendEmailSubject.SEND_WELCOME_MAIL_TO_COLLEGE, mail_html);
                        }

                        // }
                    }
                });
            return true;
        } catch (e) {
            return false;
        } finally {
            // // await sequelize.close();
        }
    },

    async getInvitation(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const whereConditions = {
                ...(search && {
                    [Op.or]: [
                        { userEmail: { [Op.like]: `%${search}%` } },
                        { lastName: { [Op.like]: `%${search}%` } },
                        { firstName: { [Op.like]: `%${search}%` } },
                    ],
                }),
                orgId: orgId
            };

            const { rows: invitations, count: total } = await db.InstUserInvitation.findAndCountAll({
                where: whereConditions,
                offset,
                limit: Number(limit),
                order: [['invitationId', 'DESC']],
            });

            return {
                invitations,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: Number(page),
            };
        } catch (e) {
            return false;
        } finally {
            // await sequelize.close();
        }

    },

    async sendInvationToOrgUser(req, res) {
        if (!req.files || req.files.length === 0) {
            throw new CustomError(orgAdminAPIResponse.userInvitation.NO_FILE_FOUND, StatusCodes.BAD_REQUEST);
        }

        const moment = require('moment');
        const { orgId } = req.loggedInUser;
        const filePath = req.files[0];
        const bufferStream = new Readable();
        bufferStream.push(filePath.buffer);
        bufferStream.push(null);

        const sequelize = req.sequelizeInstance;
        const transaction = await sequelize.transaction();
        const db = req.db;

        let results = [];

        try {
            await new Promise((resolve, reject) => {
                bufferStream
                    .pipe(csvParser())
                    .on('data', (row) => results.push(row))
                    .on('end', resolve)
                    .on('error', reject);
            });

            const invalidRows = results
                .map((row, index) => {
                    const dob = row.dateOfBirth?.trim();
                    if (dob && !moment(dob, 'YYYY-MM-DD', true).isValid()) {
                        return {
                            rowNumber: index + 2,
                            userEmail: row.userEmail || 'N/A',
                            dateOfBirth: dob,
                        };
                    }
                    return null;
                })
                .filter(Boolean);

            if (invalidRows.length > 0) {
                throw new CustomError(orgAdminAPIResponse.userInvitation.INVALID_BOD, StatusCodes.BAD_REQUEST);
            }

            for (let i = 0; i < results.length; i++) {
                const rowObj = results[i];
                console.log("Row Object: ", rowObj);
                let {
                    firstName,
                    lastName,
                    userEmail,
                    dateOfBirth,
                    jobTitle,
                    companyName,
                    companyUrl,
                    cityName,
                    chapterId,
                    countryName,
                    countryCd,
                    whatsupNumber,
                    stateName,
                    profileBio,
                } = rowObj;

                if (
                    typeof firstName === 'string' &&
                    typeof lastName === 'string' &&
                    typeof userEmail === 'string'
                ) {
                    const orgData = await OrgDetail.findOne({ where: { orgId } });
                    let userExists = await AppUser.findOne({
                        where: { userEmail: userEmail },
                    });

                    console.log("User Exists: ", userExists);
                    if (!userExists) {
                        dateOfBirth = dateOfBirth ? moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate() : null;
                        let password = generatePassword();
                        password = await hashPassword(password);

                        if (countryCd && !countryCd.startsWith('+')) {
                            countryCd = '+' + countryCd;
                        }

                        userExists = await AppUser.create({
                            userEmail: userEmail,
                            firstName: firstName,
                            lastName: lastName,
                            password,
                            mobileNumber: whatsupNumber,
                            countryCd: countryCd || null,
                            dateOfBirth: dateOfBirth
                        });
                    }

                    let duplicateData = await db.InstOrgUser.findOne({
                        where: { personId: userExists.personId, orgId },
                    });

                    console.log("Duplicate Data: ", duplicateData);
                    let data;
                    const processedCity = processString(cityName);
                    const processedState = processString(stateName);
                    const processedCountry = processString(countryName);
                    const processedJobTitle = processString(jobTitle);
                    const processedCompanyName = processString(companyName);

                    await Promise.all([
                        db.InstFilterLocation.findOrCreate({
                            where: { city: processedCity, state: processedState, country: processedCountry, orgId },
                            defaults: { city: processedCity, state: processedState, country: processedCountry, orgId },
                            transaction,
                        }),

                        (processedCity && processedState && processedCountry) ? RefFilterLocation.findOrCreate({
                            where: { city: processedCity, state: processedState, country: processedCountry },
                            defaults: { city: processedCity, state: processedState, country: processedCountry },
                        }) : null,


                        db.InstFilterType.findOrCreate({
                            where: { filterCategory: 'job', filterValue: processedJobTitle, orgId },
                            defaults: { filterCategory: 'job', filterValue: processedJobTitle, orgId },
                            transaction,
                        }),

                        RefFilterType.findOrCreate({
                            where: { filterCategory: 'job', filterValue: processedJobTitle },
                            defaults: { filterCategory: 'job', filterValue: processedJobTitle },
                        }),

                        db.InstFilterType.findOrCreate({
                            where: { filterCategory: 'company', filterValue: processedCompanyName, orgId },
                            defaults: { filterCategory: 'company', filterValue: processedCompanyName, orgId },
                            transaction,
                        }),

                        RefFilterType.findOrCreate({
                            where: { filterCategory: 'company', filterValue: processedCompanyName },
                            defaults: { filterCategory: 'company', filterValue: processedCompanyName },
                        }),
                    ]);

                    if (!duplicateData) {
                        duplicateData = await db.InstOrgUser.create({
                            isUserInvited: true,
                            status: 'accepted',
                            personId: userExists.personId,
                            job: processedJobTitle,
                            company: processedCompanyName,
                            companyUrl,
                            profileBio,
                            companyUrl: companyUrl || null,
                            profileBio: profileBio || null,
                            chapterId: chapterId ? chapterId : null,
                            firstName,
                            lastName,
                            orgId,
                        });
                    } else {
                        await db.InstOrgUser.update({
                            status: 'accepted',
                        }, {
                            where: { userSeqId: duplicateData.userSeqId }
                        });

                    }

                    const associationExist = await UserAssociation.findOne({
                        where: { orgId, personId: userExists.personId },
                    });

                    if (associationExist) {
                        await UserAssociation.update(
                            {
                                instUserId: duplicateData.userSeqId,
                                status: 'accepted',
                            },
                            {
                                where: { orgId, personId: userExists.personId }
                            }
                        );
                    } else {
                        await UserAssociation.create({
                            instUserId: duplicateData.userSeqId,
                            status: 'accepted',
                            orgId,
                            personId: userExists.personId
                        });
                    }

                    if (!associationExist && (req.body.isMailNotificationSend == 'true' || req.body.isMailNotificationSend == true)) {
                        const mail_html = await getMailTemplate('org-invitation-send-to-user.ejs', {
                            firstName: firstName,
                            lastName: lastName,
                            orgName: orgData.orgName
                        });
                        sendMail(userEmail, 'Wecome to ' + orgData.orgName, mail_html);
                    }

                    // }
                }
            }

            return true;
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
            // } finally {
            // // await sequelize.close();
        }


    },

    async getInvitationForOrg(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const whereConditions = {
                ...(search && {
                    [Op.or]: [
                        { userEmail: { [Op.like]: `%${search}%` } },
                        { lastName: { [Op.like]: `%${search}%` } },
                        { firstName: { [Op.like]: `%${search}%` } },
                    ],
                })
            };

            const { rows: users, count: totalUser } = await AppUser.findAndCountAll({ where: whereConditions });
            const personIds = users.map(user => user.personId);

            let whereConditionForOrgUser = { orgId, isUserInvited: true };
            if (personIds.length > 0) {
                whereConditionForOrgUser.personId = { [Op.in]: personIds };
            }

            const { rows: invitations, count: total } = await db.InstOrgUser.findAndCountAll({
                where: whereConditionForOrgUser,
                offset,
                limit: Number(limit),
                order: [['userSeqId', 'DESC']],
            });


            const result = [];

            for (let i = 0; i < invitations.length; i++) {
                const invite = invitations[i].toJSON();
                const userData = await AppUser.findOne({
                    where: { personId: invite.personId },
                    attributes: ['userEmail']
                });

                invite.userEmail = userData ? userData.userEmail : null;
                result.push(invite);
            }

            return {
                invitations: result,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: Number(page),
            };

        } catch (e) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

};

module.exports = userInvitationServices;