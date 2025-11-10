import {
    AppUser,
    RefFilterLocation,
    RefFilterType,
    OrgDetail,
    AppUserTemp,
    UserAssociation,
} from "../../models";
import { sendOrgAdminNotification } from '../../helpers/admin-service';
const CustomError = require('../../utils/customError');
const { userApiResponses } = require("../../constant/userApiResponses");
const { StatusCodes } = require("http-status-codes");
const { sequelize } = require('../../models');
const { uploadDir } = require('../../constant');
const moment = require('moment');

const processString = (str) => str ? str.trim().toLowerCase() : (str || null);

const organisationAuthServices = {
    async organisationRegister(req, res, next) {
        const sequelize = req.sequelizeInstance;
        const transaction = await sequelize.transaction();
        const db = req.db;
        try {

            const { personId, userEmail, firstName, lastName } = req.loggedInUser;
            const {
                jobTitle,
                companyName,
                companyUrl,
                cityName,
                chapterId,
                countryName,
                stateName,
                orgId,
                profileBio,
                isProfileRemove,
                countryCd,
                whatsupNumber,
                linkedinUrl,
            } = req.body;

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, orgType: 'organisation', isApproved: true, isActive: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const chapterExist = chapterId ? await db.InstOrgChapter.findOne({
                where: { orgId, chapterId: chapterId, isActive: true }
            }) : null;
            if (!chapterExist && chapterId) {
                throw new CustomError(userApiResponses.user.INVALID_CHAPTER_ID, StatusCodes.BAD_REQUEST);
            }

            const orgUserExist = await db.InstOrgUser.findOne({
                where: { personId, orgId },
                transaction,
            });
            if (orgUserExist) {
                throw new CustomError(userApiResponses.user.ALREADY_REQUEST_SEND, StatusCodes.BAD_REQUEST);
            }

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

            let prifleName = isProfileRemove ? null : await upload_file(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE);
            const finalPrifleName = prifleName ? uploadDir.APP_USER_PROFILE_IMAGE + "/" + prifleName : null;

            const organisationUser = await db.InstOrgUser.create(
                {
                    personId,
                    job: processedJobTitle,
                    company: processedCompanyName,
                    companyUrl,
                    profileBio,
                    chapterId,
                    firstName,
                    lastName,
                    profileUrl: finalPrifleName,
                    orgId,
                },
                { transaction }
            );

            const [userData] = await AppUser.update(
                {
                    city: cityName,
                    country: countryName,
                    state: stateName,
                    whatsApp: whatsupNumber,
                    countryCd: countryCd,
                    linkedinUrl,
                },
                {
                    where: { personId },
                    returning: true,
                }
            );

            const associationExist = await UserAssociation.findOne({
                where: { orgId, personId },
            });
            if (associationExist) {
                await UserAssociation.update(
                    {
                        instUserId: organisationUser.userSeqId,
                        status: 'pending',
                    },
                    {
                        where: { orgId, personId }
                    }
                );
            } else {
                await UserAssociation.create({
                    instUserId: organisationUser.userSeqId,
                    status: 'pending',
                    orgId,
                    personId
                });
            }

            await db.InstUserInvitation.update(
                { personId }, { where: { userEmail, orgId } });

            await db.UserActivity.create({
                personId: organisationUser.userSeqId,
                activityType: 'enrolled',
                activityTypeIdentifier: organisationUser.userSeqId
            });

            await AppUserTemp.destroy({ where: { userEmail: userEmail, orgId } });
            // await InstAdminNotification.create({
            //     orgId,
            //     notificationType: 'organisationUserRegister',
            //     notificationIdentifier: organisationUser.userSeqId
            // });

            await sendOrgAdminNotification(req, res, orgId, {
                orgId,
                notificationType: 'organisationUserRegister',
                notificationIdentifier: organisationUser.userSeqId
            }, 'instUserRegister');

            await transaction.commit();

            return {
                data: { orgUser: organisationUser },
            };
        } catch (error) {
            await transaction.rollback();
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async updateOrganisationUserProfile(req, res, next) {
        const sequelize = req.sequelizeInstance;
        const transaction = await sequelize.transaction();
        const db = req.db;
        try {
            const { personId } = req.loggedInUser;
            const {
                jobTitle,
                companyName,
                isProfileRemove,
                companyUrl,
                chapterId,
                cityName,
                countryName,
                stateName,
                orgId,
                profileBio,
                countryCd,
                whatsupNumber,
                linkedinUrl,
                firstName,
                dateOfBirth,
                lastName
            } = req.body;

            const organisationExist = await OrgDetail.findOne({
                where: { orgId, orgType: 'organisation', isApproved: true, isActive: true },
            });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const chapterExist = chapterId ? await db.InstOrgChapter.findOne({
                where: { orgId, chapterId: chapterId, isActive: true }
            }) : null;
            if (!chapterExist && chapterId) {
                throw new CustomError(userApiResponses.user.INVALID_CHAPTER_ID, StatusCodes.BAD_REQUEST);
            }

            const existingUser = await db.InstOrgUser.findOne({
                where: { personId, orgId },
                transaction,
            });
            if (!existingUser) {
                throw new CustomError(userApiResponses.user.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
            }

            const processedCity = processString(cityName);
            const processedState = processString(stateName);
            const processedCountry = processString(countryName);
            const processedJobTitle = processString(jobTitle);
            const processedCompanyName = processString(companyName);
            await Promise.all([
                processedCity && processedState && processedCountry ? db.InstFilterLocation.upsert(
                    {
                        city: processedCity,
                        state: processedState,
                        country: processedCountry,
                        orgId,
                    },
                    {
                        where: { city: processedCity, state: processedState, country: processedCountry, orgId },
                        transaction,
                    }
                ) : null,

                db.InstFilterType.upsert(
                    {
                        filterCategory: 'job',
                        filterValue: processedJobTitle,
                        orgId,
                    },
                    {
                        where: { filterCategory: 'job', filterValue: processedJobTitle, orgId },
                        transaction,
                    }
                ),

                RefFilterType.upsert(
                    {
                        filterCategory: 'job',
                        filterValue: processedJobTitle,
                    },
                    {
                        where: { filterCategory: 'job', filterValue: processedJobTitle },
                    }
                ),

                db.InstFilterType.upsert(
                    {
                        filterCategory: 'company',
                        filterValue: processedCompanyName,
                        orgId,
                    },
                    {
                        where: { filterCategory: 'company', filterValue: processedCompanyName, orgId },
                        transaction,
                    }
                ),

                RefFilterType.upsert(
                    {
                        filterCategory: 'company',
                        filterValue: processedCompanyName,
                    },
                    {
                        where: { filterCategory: 'company', filterValue: processedCompanyName },
                    }
                ),
            ]);

            const finalProfileName = isProfileRemove ? null : await handleFileEdit(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE, existingUser.dataValues.profileUrl);
            await db.InstOrgUser.update(
                {
                    job: processedJobTitle,
                    company: processedCompanyName,
                    companyUrl,
                    profileBio,
                    chapterId,
                    firstName,
                    lastName,
                    dateOfBirth: moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate(),
                    status: existingUser.status == 'rejected' ? 'pending' : existingUser.status,
                    profileUrl: finalProfileName,
                },
                { where: { personId, orgId }, transaction }
            );

            const data = {
                city: processedCity,
                country: processedCountry,
                state: processedState,
                countryCd: countryCd,
                whatsApp: whatsupNumber,
                linkedinUrl,
                dateOfBirth: moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate(),
                firstName,
                lastName
            };

            const cleanedData = Object.fromEntries(
                Object.entries(data).filter(([_, value]) => value !== null)
            );

            await AppUser.update(
                cleanedData,
                { where: { personId } }
            );

            await transaction.commit();
            const userData = await db.InstOrgUser.findOne({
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

module.exports = organisationAuthServices;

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
