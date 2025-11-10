import {
    UserAssociation,
    AppUser,
    RefFilterLocation,
    RefCollegeDegree,
    OrgDetail,
    AppUserTemp,
    RefFilterType,
} from "../../models";
const { uploadDir } = require('../../constant');
const { Op, where } = require('sequelize');
const moment = require('moment');
const CustomError = require('../../utils/customError');
const { userApiResponses } = require("../../constant/userApiResponses");
const { StatusCodes } = require("http-status-codes");
const { sequelize } = require('../../models');
const processString = (str) => str ? str.trim().toLowerCase() : str;
import { sendOrgAdminNotification } from '../../helpers/admin-service';

const collegeUserServices = {
    async collegeRegister(req, res, next) {
        const sequelize = req.sequelizeInstance;
        const transaction = await sequelize.transaction();
        const db = req.db;
        try {
            const { personId, userEmail, firstName, lastName } = req.loggedInUser;
            const {
                orgId,
                userType,
                studentId,
                employeeId,
                passoutYear,
                degreeId,
                deptId,
                isProfileRemove,
                chapterId,
                enrollDt,
                profileBio,
                currentStatus,
                whatsupNumber,
                countryCd,
                linkedinUrl,
                educations = [],
                employments = [],
            } = req.body;

            const colgExist = await OrgDetail.findOne({
                where: { orgId, orgType: 'college', isApproved: true, isActive: true },
            });
            if (!colgExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const chapterExist = chapterId ? await db.InstOrgChapter.findOne({
                where: { chapterId: chapterId, isActive: true }
            }) : null;
            if (!chapterExist && chapterId) {
                throw new CustomError(userApiResponses.user.INVALID_CHAPTER_ID, StatusCodes.BAD_REQUEST);
            }

            const existingUser = await db.InstCollegeUser.findOne({ where: { orgId, personId }, transaction });
            if (existingUser) {
                throw new CustomError(userApiResponses.user.ALREADY_REQUEST_SEND_FOR_COLG, StatusCodes.CONFLICT);
            }

            const [degree, department, college] = await Promise.all([
                db.InstCollegeDegree.findOne({
                    where: { degreeId, deptId, orgId, isActive: true },
                    transaction,
                }),
                db.InstCollegeDepartment.findOne({
                    where: { deptId, orgId, isActive: true },
                    transaction,
                }),
                OrgDetail.findOne({
                    where: { orgId, isApproved: true, isActive: true, orgType: 'college' }
                }),
            ]);

            if (!college) throw new CustomError(userApiResponses.user.INVAlID_COLG_ID, StatusCodes.CONFLICT);
            if (!degree) throw new CustomError(userApiResponses.user.INVAlID_DEGREE_ID, StatusCodes.CONFLICT);
            if (!department) throw new CustomError(userApiResponses.user.INVAlID_DEPT_ID, StatusCodes.CONFLICT);

            let prifleName = isProfileRemove ? null : await upload_file(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE);
            const finalPrifleName = prifleName ? uploadDir.APP_USER_PROFILE_IMAGE + "/" + prifleName : null;

            const newCollegeUser = await db.InstCollegeUser.create(
                {
                    orgId,
                    studentId,
                    personId,
                    degreeId,
                    deptId,
                    currentStatus,
                    passoutYear,
                    profileBio,
                    whatsupNumber,
                    employeeId,
                    userType,
                    chapterId,
                    enrollDt,
                    firstName,
                    lastName,
                    profileUrl: finalPrifleName,
                    status: 'pending',
                },
                { transaction }
            );

            const educationPromises = educations.map(async (education) => {
                const { degreeName, cityName, stateName, countryName, institutionName, passoutYear } = education;

                const processedCity = cityName ? processString(cityName) : null;
                const processedState = stateName ? processString(stateName) : null;
                const processedCountry = countryName ? processString(countryName) : null;
                const processedDegree = processString(degreeName);

                await RefCollegeDegree.findOrCreate({
                    where: { degreeName: processedDegree },
                    defaults: { degreeName: processedDegree },
                });

                if (processedCity && processedState && processedCountry) {
                    await RefFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry },
                        defaults: { city: processedCity, state: processedState, country: processedCountry },
                    });

                    await db.InstFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        defaults: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        transaction,
                    });
                }

                await RefFilterType.findOrCreate({
                    where: { filterCategory: 'college', filterValue: institutionName.trim() },
                    defaults: { filterCategory: 'college', filterValue: institutionName.trim() },
                });

                await db.InstUserEducation.create(
                    {
                        personId: newCollegeUser.userSeqId,
                        institutionName,
                        degree: processedDegree,
                        city: cityName,
                        country: countryName,
                        state: stateName,
                        passoutYear,
                    },
                    { transaction }
                );
            });

            const employmentPromises = employments.map(async (employment) => {
                const { jobTitle, companyName, cityName, countryName, stateName, companyUrl } = employment;

                const processedJobTitle = processString(jobTitle);
                const processedCompanyName = processString(companyName);
                const processedCity = processString(cityName);
                const processedState = processString(stateName);
                const processedCountry = processString(countryName);

                if (processedCity && processedState && processedCountry) {
                    await RefFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry },
                        defaults: { city: processedCity, state: processedState, country: processedCountry },
                    });

                    await db.InstFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        defaults: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        transaction,
                    });
                }

                await RefFilterType.findOrCreate({
                    where: { filterCategory: 'job', filterValue: processedJobTitle },
                    defaults: { filterCategory: 'job', filterValue: processedJobTitle },
                });

                await db.InstFilterType.upsert(
                    {
                        filterCategory: 'job',
                        filterValue: processedJobTitle,
                        orgId,
                    },
                    {
                        where: { filterCategory: 'job', filterValue: processedJobTitle, orgId },
                        transaction,
                    }
                );

                await RefFilterType.findOrCreate({
                    where: { filterCategory: 'company', filterValue: processedCompanyName },
                    defaults: { filterCategory: 'company', filterValue: processedCompanyName },
                });

                await db.InstFilterType.upsert(
                    {
                        filterCategory: 'company',
                        filterValue: processedCompanyName,
                        orgId,
                    },
                    {
                        where: { filterCategory: 'company', filterValue: processedCompanyName, orgId },
                        transaction,
                    }
                );

                await db.InstUserEmployment.create(
                    {
                        personId: newCollegeUser.userSeqId,
                        jobTitle: processedJobTitle,
                        companyName: processedCompanyName,
                        companyUrl,
                        city: processedCity,
                        state: processedState,
                        country: processedCountry,
                    },
                    { transaction }
                );
            });

            await Promise.all([...educationPromises, ...employmentPromises]);

            await AppUser.update(
                { whatsApp: whatsupNumber, countryCd, linkedinUrl },
                { where: { personId } }
            );

            const associationExist = await UserAssociation.findOne({
                where: { orgId, personId },
            });
            if (associationExist) {
                await UserAssociation.update(
                    {
                        instUserId: newCollegeUser.userSeqId,
                        status: 'pending',
                    },
                    {
                        where: { orgId, personId }
                    }
                );
            } else {
                await UserAssociation.create({
                    instUserId: newCollegeUser.userSeqId,
                    status: 'pending',
                    orgId,
                    personId
                });
            }

            await db.InstUserInvitation.update(
                { personId }, { where: { userEmail, orgId } });
            await AppUserTemp.destroy({ where: { userEmail: userEmail, orgId } });
            await db.UserActivity.create({
                personId: newCollegeUser.userSeqId,
                activityType: 'enrolled',
                activityTypeIdentifier: newCollegeUser.userSeqId
            });

            // await InstAdminNotification.create({
            //     orgId,
            //     notificationType: 'collegeUserRegister',
            //     notificationIdentifier: newCollegeUser.userSeqId
            // });
            await sendOrgAdminNotification(req, res, orgId, {
                orgId,
                notificationType: 'collegeUserRegister',
                notificationIdentifier: newCollegeUser.userSeqId,
            }, 'collegeUserRegister', {
                userName: firstName + ' ' + lastName,
                userEmail: userEmail,
                deptName: department.deptName,
                passoutYear: passoutYear,
                studentId: studentId
            });

            const mail_html = await getMailTemplate('user-request-pending.ejs', {
                userName: firstName + ' ' + lastName,
                orgName: colgExist.orgName,
                deptName: department.deptName,
                adminEmail: colgExist.orgEmail,
                orgEmail: colgExist.orgEmail,
                websiteUrl: colgExist.websiteUrl
            });
            sendMail(userEmail, 'Subject: Registration Request – Status Update', mail_html);

            await transaction.commit();

            return { data: { collegeUser: newCollegeUser } };
        } catch (error) {
            await transaction.rollback();
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async updateCollegeUserProfile(req, res, next) {
        const sequelize = req.sequelizeInstance;
        const transaction = await sequelize.transaction();
        const db = req.db;
        try {

            const { personId } = req.loggedInUser;
            const {
                studentId,
                employeeId,
                passoutYear,
                isProfileRemove,
                degreeId,
                chapterId,
                deptId,
                enrollDt,
                profileBio,
                currentStatus,
                countryCd,
                whatsupNumber,
                linkedinUrl,
                orgId,
                firstName,
                dateOfBirth,
                lastName,
                cityName,
                countryName,
                stateName,
                educations = [],
                employments = [],
            } = req.body;

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, orgType: 'college', isApproved: true, isActive: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const chapterExist = chapterId ? await db.InstOrgChapter.findOne({
                where: { chapterId: chapterId, isActive: true }
            }) : null;
            if (!chapterExist && chapterId) {
                throw new CustomError(userApiResponses.user.INVALID_CHAPTER_ID, StatusCodes.BAD_REQUEST);
            }

            const existingUser = await db.InstCollegeUser.findOne({
                where: { personId, orgId },
                transaction,
            });
            if (!existingUser) {
                throw new CustomError(userApiResponses.user.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
            }

            const finalProfileName = isProfileRemove ? null : await handleFileEdit(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE, existingUser.dataValues.profileUrl);

            await db.InstCollegeUser.update(
                {
                    studentId,
                    employeeId,
                    degreeId,
                    deptId,
                    passoutYear,
                    enrollDt,
                    chapterId,
                    firstName,
                    lastName,
                    profileBio,
                    dateOfBirth: moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate(),
                    currentStatus,
                    status: existingUser.status == 'rejected' ? 'pending' : existingUser.status,
                    profileUrl: finalProfileName,
                },
                { where: { personId }, transaction }
            );

            let educationIds = [];
            const educationPromises = educations.map(async (education) => {
                const { degreeName, cityName, stateName, countryName, institutionName, passoutYear } = education;

                const processedDegree = processString(degreeName);
                const processedInstitution = processString(institutionName);
                const processedCity = cityName ? processString(cityName) : null;
                const processedState = stateName ? processString(stateName) : null;
                const processedCountry = countryName ? processString(countryName) : null;

                await RefCollegeDegree.findOrCreate({
                    where: { degreeName: processedDegree },
                    defaults: { degreeName: processedDegree },
                });

                if (processedCity && processedState && processedCountry) {
                    await RefFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry },
                        defaults: { city: processedCity, state: processedState, country: processedCountry },
                    });

                    await db.InstFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        defaults: { city: processedCity, state: processedState, country: processedCountry, orgId },
                    });
                }

                await RefFilterType.findOrCreate({
                    where: { filterCategory: 'college', filterValue: processedInstitution },
                    defaults: { filterCategory: 'college', filterValue: processedInstitution },
                });

                const [educationRecord] = await db.InstUserEducation.upsert(
                    {
                        personId: existingUser.userSeqId,
                        institutionName: processedInstitution,
                        degree: processedDegree,
                        city: cityName,
                        state: stateName,
                        country: countryName,
                        passoutYear,
                    },
                    {
                        where: { personId: existingUser.userSeqId, institutionName: processedInstitution },
                        transaction,
                        returning: true,
                    }
                );

                educationIds.push(educationRecord.id);
            });

            await db.InstUserEducation.destroy({
                where: {
                    personId: existingUser.userSeqId,
                    id: { [Op.notIn]: educationIds },
                },
                transaction,
            });

            const employmentIds = [];
            const employmentPromises = employments.map(async (employment) => {
                const { jobTitle, companyName, cityName, countryName, stateName, companyUrl } = employment;
                const processedJobTitle = processString(jobTitle);
                const processedCompanyName = processString(companyName);
                const processedCity = processString(cityName);
                const processedState = processString(stateName);
                const processedCountry = processString(countryName);

                if (processedCity && processedState && processedCountry) {
                    await RefFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry },
                        defaults: { city: processedCity, state: processedState, country: processedCountry },
                    });

                    await db.InstFilterLocation.findOrCreate({
                        where: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        defaults: { city: processedCity, state: processedState, country: processedCountry, orgId },
                    });
                }

                await RefFilterType.findOrCreate({
                    where: { filterCategory: 'job', filterValue: processedJobTitle },
                    defaults: { filterCategory: 'job', filterValue: processedJobTitle },
                });

                await db.InstFilterType.upsert(
                    {
                        filterCategory: 'job',
                        filterValue: processedJobTitle,
                        orgId,
                    },
                    {
                        where: { filterCategory: 'job', filterValue: processedJobTitle, orgId },
                        transaction,
                    }
                );

                await RefFilterType.findOrCreate({
                    where: { filterCategory: 'company', filterValue: processedCompanyName },
                    defaults: { filterCategory: 'company', filterValue: processedCompanyName },
                });

                await db.InstFilterType.upsert(
                    {
                        filterCategory: 'company',
                        filterValue: processedCompanyName,
                        orgId,
                    },
                    {
                        where: { filterCategory: 'company', filterValue: processedCompanyName, orgId },
                        transaction,
                    }
                );

                const [employmentRecord] = await db.InstUserEmployment.upsert(
                    {
                        personId: existingUser.userSeqId,
                        jobTitle: processString(jobTitle),
                        companyName: processedCompanyName,
                        companyUrl,
                        city: processedCity,
                        state: processedState,
                        country: processedCountry,
                    },
                    {
                        where: { personId: existingUser.userSeqId, companyName: processedCompanyName },
                        transaction,
                        returning: true,
                    }
                );

                employmentIds.push(employmentRecord.id);

            });

            await db.InstUserEmployment.destroy({
                where: {
                    personId: existingUser.userSeqId,
                    id: { [Op.notIn]: employmentIds },
                },
                transaction,
            });

            await Promise.all([...educationPromises, ...employmentPromises]);
            let processedCity = processString(cityName);
            let processedState = processString(stateName);
            let processedCountry = processString(countryName);

            await AppUser.update(
                {
                    whatsApp: whatsupNumber,
                    countryCd,
                    linkedinUrl,
                    dateOfBirth: moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate(),
                    firstName,
                    lastName,
                    city: processedCity,
                    country: processedCountry,
                    state: processedState,
                },
                { where: { personId } }
            );

            await transaction.commit();

            const userData = await db.InstCollegeUser.findOne({
                where: { personId }
            });

            existingUser.status == 'rejected' ? await sendOrgAdminNotification(req, res, orgId, {
                orgId,
                notificationType: 'rejectedProfileUpdate',
                notificationIdentifier: existingUser.userSeqId
            }, 'rejectedProfileUpdate') : null;

            await db.UserActivity.create({
                personId: existingUser.userSeqId,
                activityType: 'updateProfile',
                activityTypeIdentifier: existingUser.userSeqId
            });

            return { data: userData };
        } catch (error) {
            await transaction.rollback();
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    }

};

module.exports = collegeUserServices;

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
