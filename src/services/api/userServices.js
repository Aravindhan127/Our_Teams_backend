import {
    AppUser,
    AppUserTemp,
    VerifyCode,
    UserAssociation,
    OrgDetail,
} from "../../models";
const { verifyPassword, hashPassword } = require("../../utils/passwordBcrypt");
const { issueAccessToken } = require("../../utils/jwtToken");
const { UniqueOTP } = require("unique-string-generator");
const { uploadDir, sendEmailSubject } = require('../../constant');
const CustomError = require('../../utils/customError');
const { userApiResponses } = require("../../constant/userApiResponses");
const { Op, where } = require('sequelize');
const moment = require('moment');
const { multiDBwithAssociation } = require('../../models/org/index');

const UserServices = {

    async login(req, res) {
        const { userEmail, password, loginType, firstName, lastName, linkedinSocialId, linkedinProfileUrl } = req.body;
        // const mail_html = await getMailTemplate('org-invitation-send-to-user.ejs', {
        //     firstName: 'firstName',
        //     lastName: 'lastName',
        // });
        // sendMail(userEmail, 'test', mail_html);

        // return;
        let user = null;
        if (loginType == 'email') {
            user = await emailLogin(userEmail, password);
        } else {
            user = await linkedInLogin({
                firstName, lastName, linkedinSocialId, linkedinProfileUrl, userEmail
            });
        }

        if (!user)
            throw new CustomError(userApiResponses.INCORRECT_EMAIL, StatusCodes.BAD_REQUEST);

        const orgAssociations = await UserAssociation.findAll({
            where: { personId: user.personId },
            include: [
                {
                    model: OrgDetail, as: 'orgDetail',
                    attributes: ['orgId', 'orgName', 'orgType', 'databaseName', 'dbPassword', 'dbHostName', 'dbUserName', 'isExternalDbExist', 'orgEmail', 'orgCode', 'logo', 'brandingFile', 'isApproved', 'isActive', 'contactNumber', 'websiteUrl', 'streetAddress', 'state', 'city', 'country', 'postalCode']
                }
            ],
        });

        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
        const orgData = await Promise.all(
            orgAssociations.map(async (association) => {
                const { orgDetail } = association;
                const { db, sequelize } = await multiDBwithAssociation(orgDetail?.databaseName || process.env.DB_NAME, orgDetail);
                let additionalUserData = null;

                orgDetail.logo = orgDetail.logo ? `${baseUrl}/${orgDetail.logo}` : null;
                orgDetail.brandingFile = orgDetail.brandingFile ? `${baseUrl}/${orgDetail.brandingFile}` : null;

                if (orgDetail.orgType === 'college') {
                    additionalUserData = await db.InstCollegeUser.findOne({
                        where: { personId: user.personId, orgId: orgDetail.orgId }
                    });
                } else {
                    additionalUserData = await db.InstOrgUser.findOne({
                        where: { personId: user.personId, orgId: orgDetail.orgId }
                    });
                }

                // await sequelize.close();
                return {
                    ...association.toJSON(),
                    orgUserData: additionalUserData
                };
            })
        );

        const token = issueAccessToken({
            id: user.personId,
            loginType: "user",
        });

        return {
            data: {
                user,
                orgData,
                token
            }
        };
    },

    async userRegister(req, res, next) {
        const { userEmail, password, firstName, lastName, linkedinSocialId, linkedinProfileUrl, orgId, dateOfBirth } = req.body;
        let existingUser = await AppUser.findOne({
            where: { userEmail }
        });

        const isOrgExist = await OrgDetail.findOne({
            where: { orgId, isApproved: true, isActive: true },
            attributes: ['orgId', 'orgName', 'orgType', 'streetAddress', 'city', 'state', 'country', 'logo', 'brandingFile', 'isApproved', 'isActive']
        });
        if (!isOrgExist)
            throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);

        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
        isOrgExist.logo = isOrgExist.logo ? `${baseUrl}/${isOrgExist.logo}` : null;
        isOrgExist.brandingFile = isOrgExist.brandingFile ? `${baseUrl}/${isOrgExist.brandingFile}` : null;

        if (existingUser) {
            throw new CustomError(userApiResponses.user.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);
        }

        const hashedPassword = await hashPassword(password);
        let isUserExist = await AppUserTemp.findOne({
            where: { userEmail, orgId: null }
        });

        if (isUserExist) {
            isUserExist.firstName = firstName;
            isUserExist.lastName = lastName;
            isUserExist.userEmail = userEmail;
            isUserExist.password = hashedPassword;
            isUserExist.dateOfBirth = moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate();
            isUserExist.linkedinProfileUrl = linkedinProfileUrl;
            isUserExist.linkedinSocialId = linkedinSocialId;
            isUserExist.save();
        } else {
            isUserExist = await AppUserTemp.create({
                firstName,
                lastName,
                userEmail,
                dateOfBirth: moment.utc(dateOfBirth, 'YYYY-MM-DD').toDate(),
                password: hashedPassword,
                linkedinProfileUrl: linkedinProfileUrl,
                linkedinSocialId: linkedinSocialId
            });
        }

        const OTP = process.env.EMAIL_IN_TEST_MODE == 'true' ? 1234 : UniqueOTP(4);
        if (process.env.EMAIL_IN_TEST_MODE !== 'true') {

            const mail_html = await getMailTemplate('register-verification.ejs', {
                email: userEmail,
                appName: process.env.APP_NAME,
                password: password,
                OTP: OTP
            });
            sendMail(userEmail, sendEmailSubject.REGISTER_VERIFICATION, mail_html);
        }

        const existingRequest = await VerifyCode.findOne({
            where: {
                userId: isUserExist.personId,
                userType: 'userReg',
            },
        });

        if (existingRequest) {
            await existingRequest.update({
                verficationCd: OTP,
                cdVerified: false,
            });
        } else {
            await VerifyCode.create({
                userId: isUserExist.personId,
                userType: "userReg",
                verficationCd: OTP,
            });
        }

        const token = issueAccessToken({
            id: isUserExist.personId,
            loginType: "registerVerificationRequest",
        });
        return { data: { user: isUserExist, orgData: isOrgExist, token } };

    },

    async resendOTPtoSignUpUser(req, res) {
        const { userEmail } = req.body;
        let existingUser = await AppUser.findOne({
            where: { userEmail }
        });

        if (existingUser) {
            throw new CustomError(userApiResponses.user.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);
        }

        let isUserExist = await AppUserTemp.findOne({
            where: { userEmail, orgId: null }
        });

        if (!isUserExist) {
            throw new CustomError(userApiResponses.user.INVALID_EMAIL, StatusCodes.BAD_REQUEST);
        }

        const OTP = process.env.EMAIL_IN_TEST_MODE == 'true' ? 1234 : UniqueOTP(4);
        if (process.env.EMAIL_IN_TEST_MODE !== 'true') {
            const mail_html = await getMailTemplate('register-verification.ejs', {
                email: userEmail,
                appName: process.env.APP_NAME,
                OTP: OTP
            });
            sendMail(userEmail, sendEmailSubject.REGISTER_VERIFICATION, mail_html);
        }

        const existingRequest = await VerifyCode.findOne({
            where: {
                userId: isUserExist.personId,
                userType: 'userReg',
            },
        });

        if (existingRequest) {
            await existingRequest.update({
                verficationCd: OTP,
                cdVerified: false,
            });
        } else {
            await VerifyCode.create({
                userId: isUserExist.personId,
                userType: "userReg",
                verficationCd: OTP,
            });
        }

        const token = issueAccessToken({
            id: isUserExist.personId,
            loginType: "registerVerificationRequest",
        });
        return { data: { user: isUserExist, token } };

    },

    async isUserExist(req, res) {
        const { orgId } = req.query;
        const { personId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const isOrgExist = await OrgDetail.findOne({ where: { orgId, isApproved: true, isActive: true } });
            if (!isOrgExist)
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);

            let orgData = null;
            if (isOrgExist.orgType == 'college') {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                            attributes: ['orgId', 'orgName', 'orgType']
                        },
                    ],
                });

                orgData = await Promise.all(orgData.map(async item => {
                    let collegeUser = await db.InstCollegeUser.findOne({ where: { personId: item.personId, orgId } });
                    const plainItem = item.get({ plain: true });
                    plainItem.collegeUser = collegeUser;
                    return plainItem;
                }));

            } else {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                            attributes: ['orgId', 'orgName', 'orgType']
                        },
                    ],
                });

                orgData = await Promise.all(orgData.map(async item => {
                    const orgUser = await db.InstOrgUser.findOne({ where: { personId: item.personId, orgId } });
                    const plainItem = item.get({ plain: true });
                    plainItem.orgUser = orgUser;
                    return plainItem;
                }));

            }

            return {
                data: { orgData }
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async editProfile(req, res, next) {
        const { personId, orgId } = req.loggedInUser;
        const { firstName, lastName, linkedinUrl, whatsApp, countryCd, city, state, country, isProfileRemove } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let userData = await AppUser.update({
                firstName,
                lastName,
                linkedinUrl,
                whatsApp,
                countryCd,
                city,
                state,
                country
            }, {
                where: { personId }
            });

            const isOrgExist = await OrgDetail.findOne({ where: { orgId, isApproved: true, isActive: true } });
            if (!isOrgExist)
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);

            let isProfileRemoveFlag = (isProfileRemove == 'true' && isProfileRemove !== 'false') || isProfileRemove == 1 ? true : false;
            if (isOrgExist.orgType === 'college') {
                const existingUser = await db.InstCollegeUser.findOne({
                    where: { personId, orgId },
                });

                if (existingUser) {
                    let finalProfileName = isProfileRemoveFlag ? null : await handleFileEdit(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE, existingUser.dataValues.profileUrl);
                    await db.InstCollegeUser.update(
                        {
                            profileUrl: finalProfileName,
                            firstName,
                            lastName
                        },
                        { where: { personId, orgId } }
                    );
                }

            } else {
                const existingUser = await db.InstOrgUser.findOne({
                    where: { personId, orgId },
                });

                if (existingUser) {
                    const finalProfileName = isProfileRemoveFlag ? null : await handleFileEdit(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE, existingUser.dataValues.profileUrl);
                    await db.InstOrgUser.update(
                        {
                            profileUrl: finalProfileName,
                            firstName,
                            lastName
                        },
                        { where: { personId, orgId } }
                    );
                }

            }

            const updatedUser = await AppUser.findOne({
                where: { personId },
            });

            return { data: updatedUser };
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getOrgList(req, res) {
        let { search, orgType } = req.query;

        const whereConditions = {
            ...(search && {
                [Op.or]: [
                    { orgName: { [Op.like]: `%${search}%` } },
                    { orgEmail: { [Op.like]: `%${search}%` } },
                ],
            }),
            isApproved: true,
            isActive: true,
            ...(orgType && { orgType })
        };

        const { rows: orgList, count: total } = await OrgDetail.findAndCountAll({
            where: whereConditions,
            attributes: ['orgId', 'orgName', 'orgEmail', 'orgCode', 'orgType', 'isApproved', 'isActive'],
        });

        return {
            data: { orgList: orgList },
        };

    },

    async signUpOTPVerify(req, res, next) {
        const { personId } = req.loggedInUser;
        const { otp: passwordResetOtp, orgId } = req.body;
        const user = await AppUserTemp.findOne({
            where: { personId },
        });

        const verificationRequestData = await VerifyCode.findOne({
            where: {
                userId: user.personId,
                userType: 'userReg',
                verficationCd: passwordResetOtp,
                cdVerified: false
            }
        });
        if (!verificationRequestData) {
            throw new CustomError(userApiResponses.user.INCORRECT_OTP_MSG, StatusCodes.BAD_REQUEST);
        }

        let prifleName = await upload_file(req, res, next, "profile", uploadDir.APP_USER_PROFILE_IMAGE);
        const finalPrifleName = prifleName ? uploadDir.APP_USER_PROFILE_IMAGE + "/" + prifleName : null;
        user.profileUrl = finalPrifleName;

        const createdData = await AppUser.create({
            userEmail: user.userEmail,
            firstName: user.firstName,
            lastName: user.lastName,
            password: user.password,
            dateOfBirth: user.dateOfBirth,
            profileUrl: user.profileUrl,
            linkedinProfileUrl: user.linkedinProfileUrl,
            linkedinSocialId: user.linkedinSocialId,
        });

        await AppUserTemp.destroy({ where: { personId: user.personId, orgId: null } });
        await VerifyCode.destroy({
            where: {
                userId: user.personId,
                userType: 'userReg',
            }
        });

        const token = issueAccessToken({
            id: createdData.personId,
            loginType: "user",
        });

        const orgData = orgId ? await OrgDetail.findOne({
            where: { orgId, isActive: true },
            attributes: ['orgId', 'orgName', 'orgType', 'streetAddress', 'city', 'state', 'country', 'logo', 'brandingFile']
        }) : null;

        return { data: { user, token, orgData } };
    },

    async deleteUserProfile(req, res, next) {
        const { personId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const instOrgUsers = await db.InstOrgUser.findAll({ where: { personId: personId } });
            const instCollegeUsers = await db.InstCollegeUser.findAll({ where: { personId: personId } });

            const allUserEntries = [...instOrgUsers, ...instCollegeUsers];

            for (const userEntry of allUserEntries) {
                const userSeqId = userEntry.userSeqId;

                await db.InstFavouriteNews.destroy({ where: { personId: userSeqId } });
                await db.InstNewsLetterComment.destroy({ where: { personId: userSeqId } });
                await db.InstSaveNews.destroy({ where: { personId: userSeqId } });

                await db.InstUserNotification.destroy({ where: { personId: userSeqId } });
                await db.InstUserEducation.destroy({ where: { personId: userSeqId } });
                await db.InstUserConnection.destroy({
                    where: {
                        [Op.or]: [
                            { connxPersonId: userSeqId },
                            { personId: userSeqId }
                        ]
                    }
                });

                await db.InstChat.destroy({
                    where: {
                        [Op.or]: [
                            { receiverId: userSeqId },
                            { senderId: userSeqId }
                        ]
                    }
                });

                await db.InstUserEmployment.destroy({ where: { personId: userSeqId } });
                const lounges = await db.InstLounge.findAll({
                    where: { personId: userSeqId },
                    attributes: ['loungeId']
                });

                const loungeIds = lounges.map(lounge => lounge.loungeId);
                if (loungeIds.length > 0) {
                    await db.InstLoungeMedia.destroy({ where: { loungeId: loungeIds } });
                    await db.InstLounge.destroy({ where: { personId: userSeqId } });
                }

                await db.InstAdminNotification.destroy({
                    where: {
                        [Op.or]: [
                            {
                                notificationIdentifier: loungeIds,
                                notificationType: { [Op.in]: ['loungeCreated', 'pollcreated'] }
                            },
                            {
                                notificationIdentifier: userSeqId,
                                notificationType: { [Op.in]: ['organisationUserRegister', 'collegeUserRegister'] }
                            }
                        ]
                    }
                });
            }

            await VerifyCode.destroy({ where: { userId: personId, userType: "userReg" } });

            await AppUserTemp.destroy({ where: { personId: personId } });
            await db.InstUserInvitation.destroy({ where: { personId: personId } });
            await UserAssociation.destroy({ where: { personId: personId } });

            await db.InstCollegeUser.destroy({ where: { personId: personId } });
            await db.InstOrgUser.destroy({ where: { personId: personId } });
            await AppUser.destroy({ where: { personId: personId } });

            return 'User deleted successfully';

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getProfileDetails(req, res) {
        const { personId, orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        if (!orgId) {
            throw new CustomError(userApiResponses.ORG_MISSING, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        }
        try {

            let user = await AppUser.findOne({
                where: {
                    personId,
                    isActive: true
                },
                attributes: { exclude: ['password', 'isActive'] }
            });

            const isOrgExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });

            let orgData = null;
            if (isOrgExist.dataValues.orgType == 'college') {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                        },
                    ],
                });

                if (orgData.length) {
                    orgData[0]['collegeUser'] = await db.InstCollegeUser.findOne({
                        where: {
                            personId: orgData[0]['personId'],
                            orgId: orgData[0]['orgId']
                        },
                        include: [
                            {
                                model: db.InstCollegeDegree,
                                as: 'degree',
                                attributes: ['degreeId', 'degreeName'],
                            },
                            {
                                model: db.InstCollegeDepartment,
                                as: 'department',
                                attributes: ['deptId', 'deptName'],
                            },
                            {
                                model: db.InstOrgChapter,
                                as: 'chapterData'
                            }
                        ]
                    });

                    let educations = await db.InstUserEducation.findAll({ where: { personId: orgData[0]['instUserId'] } });
                    let employments = await db.InstUserEmployment.findAll({ where: { personId: orgData[0]['instUserId'] } });

                    if (orgData[0]['collegeUser']) {
                        orgData[0]['collegeUser']['dataValues']['educations'] = educations;
                        orgData[0]['collegeUser']['dataValues']['employments'] = employments;
                    }
                }
            } else {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                        },
                    ],
                });

                orgData.length ? orgData[0]['orgUser'] = await db.InstOrgUser.findOne({
                    where: {
                        personId: orgData[0]['personId'],
                        orgId: orgData[0]['orgId']
                    },
                    include: [
                        {
                            model: db.InstOrgChapter,
                            as: 'chapterData'
                        }
                    ]
                }) : null;

            }

            const getInstOrgUserData = await db.InstOrgUser.findOne({
                where: { personId: personId, orgId },
            }) || await db.InstCollegeUser.findOne({
                where: { personId: personId, orgId },
            });

            const userSeqId = getInstOrgUserData ? getInstOrgUserData.userSeqId : null;
            const connectionCount = userSeqId ? await db.InstUserConnection.count({
                where: {
                    [Op.or]: [
                        { personId: userSeqId },
                        { connxPersonId: userSeqId }
                    ]
                }
            }) : 0;

            const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
            orgData = orgData.map(data => {
                const orgDetail = data.orgDetail ? data.orgDetail.get({ plain: true }) : {};
                let orgUser = {};
                let collegeUser = {};
                if (isOrgExist.orgType == 'college') {
                    collegeUser = data.collegeUser ? data.collegeUser.get({ plain: true }) : {};
                } else {
                    orgUser = data.orgUser ? data.orgUser.get({ plain: true }) : {};
                }

                return {
                    ...data.get({ plain: true }),
                    orgUser: {
                        ...orgUser,
                        profileUrl: orgUser.profileUrl ? `${baseUrl}/${orgUser.profileUrl}` : null,
                    },
                    collegeUser: {
                        ...collegeUser,
                        profileUrl: collegeUser.profileUrl ? `${baseUrl}/${collegeUser.profileUrl}` : null,
                    },
                    orgDetail: {
                        ...orgDetail,
                        logo: orgDetail.logo ? `${baseUrl}/${orgDetail.logo}` : null,
                        brandingFile: orgDetail.brandingFile ? `${baseUrl}/${orgDetail.brandingFile}` : null,
                    },
                };
            });

            if (!orgData.length) {
                isOrgExist.logo = isOrgExist.logo ? `${baseUrl}/${isOrgExist.logo}` : null;
                isOrgExist.brandingFile = isOrgExist.brandingFile ? `${baseUrl}/${isOrgExist.brandingFile}` : null;
                orgData.push({
                    orgDetail: isOrgExist
                })
            }

            user = user.appendBasePath(req);
            return {
                data: { user, connectionCount, orgData }
            }
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getProfileDetailsForNetwork(req, res) {
        const { personId, orgId } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        if (!orgId) {
            throw new CustomError(userApiResponses.ORG_MISSING, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        }
        try {

            let user = await AppUser.findOne({
                where: {
                    personId,
                    isActive: true
                },
                attributes: { exclude: ['password', 'isActive'] }
            });

            const isOrgExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });

            let orgData = null;
            if (isOrgExist.dataValues.orgType == 'college') {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                        },
                    ],
                });

                if (orgData.length) {
                    orgData[0]['collegeUser'] = await db.InstCollegeUser.findOne({
                        where: {
                            personId: orgData[0]['personId'],
                            orgId: orgData[0]['orgId']
                        },
                        include: [
                            {
                                model: db.InstCollegeDegree,
                                as: 'degree',
                                attributes: ['degreeId', 'degreeName'],
                            },
                            {
                                model: db.InstCollegeDepartment,
                                as: 'department',
                                attributes: ['deptId', 'deptName'],
                            },
                            {
                                model: db.InstOrgChapter,
                                as: 'chapterData'
                            }
                        ]
                    });

                    let educations = await db.InstUserEducation.findAll({ where: { personId: orgData[0]['instUserId'] } });
                    let employments = await db.InstUserEmployment.findAll({ where: { personId: orgData[0]['instUserId'] } });

                    if (orgData[0]['collegeUser']) {
                        orgData[0]['collegeUser']['dataValues']['educations'] = educations;
                        orgData[0]['collegeUser']['dataValues']['employments'] = employments;
                    }
                }
            } else {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                        },
                    ],
                });

                orgData.length ? orgData[0]['orgUser'] = await db.InstOrgUser.findOne({
                    where: {
                        personId: orgData[0]['personId'],
                        orgId: orgData[0]['orgId']
                    },
                    include: [
                        {
                            model: db.InstOrgChapter,
                            as: 'chapterData'
                        }
                    ]
                }) : null;

            }

            const getInstOrgUserData = await db.InstOrgUser.findOne({
                where: { personId: personId, orgId },
            }) || await db.InstCollegeUser.findOne({
                where: { personId: personId, orgId },
            });

            const userSeqId = getInstOrgUserData ? getInstOrgUserData.userSeqId : null;
            const connectionCount = userSeqId ? await db.InstUserConnection.count({
                where: {
                    [Op.or]: [
                        { personId: userSeqId },
                        { connxPersonId: userSeqId }
                    ]
                }
            }) : 0;

            const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
            orgData = orgData.map(data => {
                const orgDetail = data.orgDetail ? data.orgDetail.get({ plain: true }) : {};
                let orgUser = {};
                let collegeUser = {};
                if (isOrgExist.orgType == 'college') {
                    collegeUser = data.collegeUser ? data.collegeUser.get({ plain: true }) : {};
                } else {
                    orgUser = data.orgUser ? data.orgUser.get({ plain: true }) : {};
                }

                return {
                    ...data.get({ plain: true }),
                    orgUser: {
                        ...orgUser,
                        profileUrl: orgUser.profileUrl ? `${baseUrl}/${orgUser.profileUrl}` : null,
                    },
                    collegeUser: {
                        ...collegeUser,
                        profileUrl: collegeUser.profileUrl ? `${baseUrl}/${collegeUser.profileUrl}` : null,
                    },
                    orgDetail: {
                        ...orgDetail,
                        logo: orgDetail.logo ? `${baseUrl}/${orgDetail.logo}` : null,
                        brandingFile: orgDetail.brandingFile ? `${baseUrl}/${orgDetail.brandingFile}` : null,
                    },
                };
            });

            if (!orgData.length) {
                isOrgExist.logo = isOrgExist.logo ? `${baseUrl}/${isOrgExist.logo}` : null;
                isOrgExist.brandingFile = isOrgExist.brandingFile ? `${baseUrl}/${isOrgExist.brandingFile}` : null;
                orgData.push({
                    orgDetail: isOrgExist
                })
            }

            user = user.appendBasePath(req);
            return {
                data: { user, connectionCount, orgData }
            }
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getProfileDetailsById(req, res) {
        const { personId, orgId } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let user = await AppUser.findOne({
                where: {
                    personId,
                    isActive: true
                },
                attributes: { exclude: ['password', 'isActive'] }
            });

            const isOrgExist = await OrgDetail.findOne({ where: { orgId, isApproved: true, isActive: true } });

            let orgData = null;

            const getInstOrgUserData = await db.InstOrgUser.findOne({
                where: { personId: personId, orgId }
            }) || await db.InstCollegeUser.findOne({
                where: { personId: personId, orgId }
            });

            const userSeqId = getInstOrgUserData ? getInstOrgUserData.userSeqId : null;
            const connectionCount = userSeqId ? await db.InstUserConnection.count({
                where: {
                    [Op.or]: [
                        { personId: userSeqId },
                        { connxPersonId: userSeqId }
                    ]
                }
            }) : 0;

            if (isOrgExist.orgType == 'college') {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                        },
                    ],
                });

                if (orgData.length) {
                    orgData[0]['collegeUser'] = await db.InstCollegeUser.findOne({
                        where: {
                            personId: orgData[0]['personId'],
                            orgId: orgData[0]['orgId']
                        },
                        include: [
                            {
                                model: db.InstCollegeDegree,
                                as: 'degree',
                                attributes: ['degreeId', 'degreeName'],
                            },
                            {
                                model: db.InstCollegeDepartment,
                                as: 'department',
                                attributes: ['deptId', 'deptName'],
                            },
                            {
                                model: db.InstOrgChapter,
                                as: 'chapterData'
                            }
                        ]
                    });

                    let educations = await db.InstUserEducation.findAll({ where: { personId: orgData[0]['instUserId'] } });
                    let employments = await db.InstUserEmployment.findAll({ where: { personId: orgData[0]['instUserId'] } });

                    if (orgData[0]['collegeUser']) {
                        orgData[0]['collegeUser']['dataValues']['educations'] = educations;
                        orgData[0]['collegeUser']['dataValues']['employments'] = employments;
                    }
                }

            } else {
                orgData = await UserAssociation.findAll({
                    where: { personId: personId, orgId },
                    include: [
                        {
                            model: OrgDetail, as: 'orgDetail',
                        },
                    ],
                });

                orgData.length ? orgData[0]['orgUser'] = await db.InstOrgUser.findOne({
                    where: {
                        personId: orgData[0]['personId'],
                        orgId: orgData[0]['orgId']
                    }
                }) : '';
            }

            const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
            const formattedOrgData = await Promise.all(
                orgData.map(async (association) => {
                    const { orgDetail } = association;
                    let additionalUserData = null;

                    orgDetail.logo = orgDetail.logo ? `${baseUrl}/${orgDetail.logo}` : null;
                    orgDetail.brandingFile = orgDetail.brandingFile ? `${baseUrl}/${orgDetail.brandingFile}` : null;
                    if (orgDetail.orgType === 'college') {
                        additionalUserData = await db.InstCollegeUser.findOne({
                            where: { personId: user.personId, orgId: orgDetail.orgId },
                            include: [{
                                model: db.InstOrgChapter,
                                as: 'chapterData'
                            }]
                        });

                    } else {
                        additionalUserData = await db.InstOrgUser.findOne({
                            where: { personId: user.personId, orgId: orgDetail.orgId },
                            include: [{
                                model: db.InstOrgChapter,
                                as: 'chapterData'
                            }]
                        });
                    }

                    if (additionalUserData) {
                        additionalUserData.profileUrl = additionalUserData.profileUrl
                            ? `${baseUrl}/${additionalUserData.profileUrl}`
                            : null;
                    }

                    return {
                        ...association.toJSON(),
                        collegeUser: orgDetail.orgType === 'college' ? additionalUserData : null,
                        orgUser: orgDetail.orgType === 'college' ? null : additionalUserData
                    };
                })
            );

            user = user ? user.appendBasePath(req) : null;
            return {
                data: { user, connectionCount, orgData: formattedOrgData }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getActivities(req, res) {
        const { orgId } = req.loggedInUser;
        let { userId, page, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);
        const offset = (page - 1) * limit;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let isUserExist = await AppUser.findOne({
                where: {
                    personId: userId,
                    isActive: true
                },
                attributes: { exclude: ['password', 'isActive'] }
            });

            if (!isUserExist) {
                throw new CustomError(userApiResponses.user.INVALID_PERSON_ID, StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserData = await db.InstOrgUser.findOne({
                where: { personId: userId, orgId: orgId }
            }) || await db.InstCollegeUser.findOne({
                where: { personId: userId, orgId: orgId }
            });

            if (!getInstOrgUserData) {
                throw new CustomError(userApiResponses.user.INVALID_PERSON_ID, StatusCodes.BAD_REQUEST);
            }

            const { rows: activities, count: total } = await db.UserActivity.findAndCountAll({
                where: {
                    personId: getInstOrgUserData.userSeqId
                },
                offset,
                limit: parseInt(limit),
                order: [['activityId', 'DESC']],
            });

            let pagination = {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            };

            return {
                activities,
                pagination: pagination
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async forgotPasswordRequest(req, res) {
        const { userEmail } = req.body;

        const user = await AppUser.findOne({
            where: { userEmail },
            attributes: ['personId', 'firstName', 'lastName', 'userEmail']
        });
        if (!user) {
            throw new CustomError(userApiResponses.INCORRECT_EMAIL, StatusCodes.BAD_REQUEST);
        }

        const OTP = process.env.EMAIL_IN_TEST_MODE == 'true' ? 1234 : UniqueOTP(4);
        if (process.env.EMAIL_IN_TEST_MODE !== 'true') {
            const mail_html = await getMailTemplate('forgot-password-otp-send.ejs', {
                userEmail,
                OTP,
            });
            sendMail(userEmail, sendEmailSubject.FORGOT_PASSWORD, mail_html);
        }

        let existingRequest = await VerifyCode.findOne({
            where: {
                userId: user.personId,
                userType: "userReq",
            },
        });

        if (existingRequest) {
            existingRequest.verficationCd = OTP;
            existingRequest.resetCd = true;
            existingRequest.cdVerified = false;
            await existingRequest.save();
        } else {
            await VerifyCode.create({
                userId: user.personId,
                userType: "userReq",
                verficationCd: OTP,
                resetCd: true
            });
        }

        const token = issueAccessToken({
            id: user.personId,
            loginType: "userVerificationRequest",
        });

        return {
            data: {
                user, token
            }
        }
    },

    async getOrgChapters(req, res) {
        const { orgId } = req.loggedInUser;
        const { search = "" } = req.query;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const searchCondition = {
                ...(search && {
                    [Op.or]: [
                        { chapterName: { [Op.like]: `%${search}%` } },
                        { location: { [Op.like]: `%${search}%` } },
                    ],
                }),
                orgId: orgId
            };

            const { rows: chapters, count: total } = await db.InstOrgChapter.findAndCountAll({
                where: searchCondition,
            });

            return {
                data: {
                    chapters: chapters,
                    total,
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async verifyForgotPasswordOTP(req, res) {
        const { personId } = req.loggedInUser;
        const { otp: passwordResetOtp } = req.body;
        const user = await AppUser.findOne({
            where: { personId },
        });

        const passwordResetRequestData = await VerifyCode.findOne({
            where: {
                userId: user.personId,
                userType: "userReq",
                verficationCd: passwordResetOtp,
                resetCd: true
            }
        });
        if (!passwordResetRequestData) {
            throw new CustomError(userApiResponses.user.INCORRECT_OTP_MSG, StatusCodes.BAD_REQUEST);
        }

        await VerifyCode.update({
            cdVerified: true,
            verficationCd: null
        }, {
            where: {
                userId: user.personId,
                userType: "userReq",
                resetCd: true
            }
        });

        return { data: { user } };
    },

    async resetForgotPassword(req, res) {
        const { personId } = req.loggedInUser;
        const { password } = req.body;
        const user = await AppUser.findOne({
            where: {
                personId,
            },
        });

        const passwordResetRequestData = await VerifyCode.findOne({
            where: {
                userId: user.personId,
                userType: "userReq"
            }
        });
        if (!passwordResetRequestData || !passwordResetRequestData.cdVerified) {
            throw new CustomError(userApiResponses.user.FIRST_VERIFY_OTP, StatusCodes.BAD_REQUEST);
        }

        const generatedHashedPassword = await hashPassword(password);
        await AppUser.update({
            password: generatedHashedPassword
        }, {
            where: { personId }
        });

        await VerifyCode.destroy({
            where: {
                userId: user.personId,
                userType: "userReq"
            }
        });

        const orgAssociations = await UserAssociation.findAll({
            where: { personId: user.personId },
            include: [
                {
                    model: OrgDetail, as: 'orgDetail',
                    attributes: ['orgId', 'orgName', 'orgType', 'databaseName', 'dbPassword', 'dbHostName', 'dbUserName', 'isExternalDbExist', 'orgEmail', 'orgCode', 'logo', 'brandingFile', 'isApproved', 'isActive', 'contactNumber', 'websiteUrl', 'streetAddress', 'state', 'city', 'country', 'postalCode']
                }
            ],
        });

        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}`;
        const orgData = await Promise.all(
            orgAssociations.map(async (association) => {
                const { orgDetail } = association;
                const { db, sequelize } = await multiDBwithAssociation(orgDetail?.databaseName || process.env.DB_NAME, orgDetail);
                let additionalUserData = null;

                orgDetail.logo = orgDetail.logo ? `${baseUrl}/${orgDetail.logo}` : null;
                orgDetail.brandingFile = orgDetail.brandingFile ? `${baseUrl}/${orgDetail.brandingFile}` : null;

                if (orgDetail.orgType === 'college') {
                    additionalUserData = await db.InstCollegeUser.findOne({
                        where: { personId: user.personId, orgId: orgDetail.orgId }
                    });
                } else {
                    additionalUserData = await db.InstOrgUser.findOne({
                        where: { personId: user.personId, orgId: orgDetail.orgId }
                    });
                }

                // await sequelize.close();
                return {
                    ...association.toJSON(),
                    orgUserData: additionalUserData
                };
            })
        );

        const token = issueAccessToken({
            id: user.personId,
            loginType: "user",
        });

        return {
            data: {
                user,
                orgData,
                token
            }
        };
    },

    async getOrgCommonData(req, res) {
        const { listType, search, deptId } = req.query;
        let listData = [];
        let dataCount = [];
        const { orgId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            if (listType == 'degree') {

                const whereConditions = {
                    ...(search && {
                        degreeName: { [Op.like]: `%${search}%` },
                    }),
                    orgId,
                    ...(deptId && { deptId })
                };

                const { rows, count } = await db.InstCollegeDegree.findAndCountAll({
                    where: whereConditions,
                    order: [['degreeName', 'ASC']],
                });

                listData = rows;
                dataCount = count;
            } else if (listType == 'department') {

                const whereConditions = {
                    ...(search && {
                        deptName: { [Op.like]: `%${search}%` },
                    }),
                    orgId
                };

                const { rows, count } = await db.InstCollegeDepartment.findAndCountAll({
                    where: whereConditions,
                    order: [['deptName', 'ASC']],
                });

                listData = rows;
                dataCount = count;
            }

            return {
                listData, dataCount
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async addOrDeleteDeviceToken(req, res) {
        const { deviceToken, type } = req.body;
        const { orgId, personId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });
            if (getInstOrgUserData && type === 'add') {
                const tokenData = await db.InstUserDeviceToken.findOne({
                    where: {
                        personId: getInstOrgUserData.userSeqId,
                        orgId,
                        deviceToken
                    }
                })
                if (tokenData) {
                    await db.InstUserDeviceToken.update({
                        personId: getInstOrgUserData.userSeqId,
                        orgId,
                        deviceToken
                    }, {
                        where: {
                            personId: getInstOrgUserData.userSeqId,
                            orgId,
                            deviceToken: tokenData.deviceToken
                        }
                    })
                }
                else {
                    await db.InstUserDeviceToken.create({
                        personId: getInstOrgUserData.userSeqId,
                        orgId,
                        deviceToken
                    });
                }
            } else if (getInstOrgUserData) {
                const getDeviceToken = await db.InstUserDeviceToken.findOne({
                    where: {
                        personId: getInstOrgUserData.userSeqId,
                        orgId,
                        deviceToken
                    }
                })
                if (!getDeviceToken) {
                    throw new CustomError(userApiResponses.instDeviceToken.DEVICE_TOKEN_NOT_FOUND, StatusCodes.BAD_REQUEST);
                }
                await db.InstUserDeviceToken.destroy({
                    where: {
                        personId: getInstOrgUserData.userSeqId,
                        orgId,
                        deviceToken
                    }
                });
            }
            return {};

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    }

}

module.exports = UserServices;

// function 
const emailLogin = async (userEmail, password) => {
    let whereCondition = {
        where:
        {
            userEmail,
            isActive: true
        }
    };

    const user = await AppUser.findOne(whereCondition);
    if (!user)
        throw new CustomError(userApiResponses.INCORRECT_EMAIL, StatusCodes.BAD_REQUEST);

    const isMatch = await verifyPassword(password, user.password);
    if (!isMatch) {
        throw new CustomError(userApiResponses.INCORRECT_PASSWORD, StatusCodes.BAD_REQUEST);
    }

    return user;
}

const linkedInLogin = async (linkedInData) => {
    const isUserLoginUsingLinkedIn = await AppUser.findOne({
        where: {
            isActive: true,
            [Op.or]: [
                {
                    userEmail: { [Op.ne]: linkedInData.userEmail },
                    linkedinSocialId: linkedInData.linkedinSocialId,
                },
                {
                    userEmail: linkedInData.userEmail,
                    linkedinSocialId: { [Op.ne]: linkedInData.linkedinSocialId },
                }
            ],
        },
    });

    if (isUserLoginUsingLinkedIn && isUserLoginUsingLinkedIn.linkedinSocialId)
        throw new CustomError(userApiResponses.user.EMAIL_ADDRESS_IS_TAKEN, StatusCodes.BAD_REQUEST);

    const isUserLoginUsingEmail = await AppUser.findOne({
        where: {
            isActive: true,
            [Op.or]: [
                {
                    userEmail: linkedInData.userEmail
                }
            ],
        },
    });

    let userData = null;
    if (!isUserLoginUsingEmail) {
        const user = await AppUser.findOrCreate({
            where: {
                linkedinSocialId: linkedInData.linkedinSocialId,
                isActive: true
            },
            defaults: {
                firstName: linkedInData.firstName,
                lastName: linkedInData.lastName,
                userEmail: linkedInData.userEmail,
                linkedinProfileUrl: linkedInData.linkedinProfileUrl,
                linkedinSocialId: linkedInData.linkedinSocialId
            }
        });
        userData = await AppUser.findOne({ where: { personId: user[0]['personId'] } });

    } else {
        isUserLoginUsingEmail.linkedinSocialId = linkedInData.linkedinSocialId;
        isUserLoginUsingEmail.save();
        userData = isUserLoginUsingEmail;
    }

    return userData;
}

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
