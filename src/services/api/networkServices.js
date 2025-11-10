
import {
    AppUser,
    UserAssociation
} from "../../models";
const { Op, Sequelize, where } = require('sequelize');
const CustomError = require('../../utils/customError');
const { userApiResponses } = require("../../constant/userApiResponses");
const { uploadDir } = require('../../constant');

const networkServices = {
    async getNewNetworkUser(req, res) {
        let {
            page = 1,
            limit = 4,
            search = '',
            job,
            company,
            degreeId,
            deptId,
            city,
            state,
            country,
            passoutYear,
            sortBy,
            sortOrder
        } = req.body;
        page = Number(page);
        limit = Number(limit);
        const offset = (page - 1) * limit;
        const { personId, orgId, orgType } = req.loggedInUser;

        const jobArray = job ? job.split(',').map(j => j.trim()) : [];
        const companyArray = company ? company.split(',').map(c => c.trim()) : [];
        const degreeIdArray = degreeId ? degreeId.split(',').map(c => c.trim()) : [];
        const deptIdArray = deptId ? deptId.split(',').map(c => c.trim()) : [];
        const cityArray = city ? city.split(',').map(c => c.trim()) : [];
        const stateArray = state ? state.split(',').map(c => c.trim()) : [];
        const countryArray = country ? country.split(',').map(c => c.trim()) : [];
        const passoutYearArray = passoutYear ? passoutYear.split(',').map(c => parseInt(c.trim())) : [];

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({
                where: { personId: personId, orgId: orgId }
            }) || await db.InstCollegeUser.findOne({
                where: { personId: personId, orgId: orgId }
            });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            let loginPlatformType = orgType;
            const connections = await db.InstUserConnection.findAll({
                where: {
                    orgId: orgId,
                    [Op.or]: [
                        { personId: getInstOrgUserLogin.userSeqId },
                        { connxPersonId: getInstOrgUserLogin.userSeqId },
                    ],
                },
            });

            const connectedIds = connections.map(connection => {
                if (connection.personId === getInstOrgUserLogin.userSeqId) {
                    return connection.connxPersonId;
                } else {
                    return connection.personId;
                }
            });

            const order = [];
            if (sortBy === 'firstName') {
                order.push(['firstName', sortOrder || 'ASC']);
            } else if (sortBy === 'passoutYear' && loginPlatformType == 'college') {
                order.push(['passoutYear', sortOrder || 'ASC']);
            } else if (sortBy === 'newUser') {
                order.push(['userSeqId', sortOrder || 'ASC']);
            }

            let { rows: appUsersData, count: totalAppUsersData } = await UserAssociation.findAndCountAll({
                where: { orgId, status: 'accepted' },
                include: [{
                    model: AppUser, as: 'appUser',
                    required: true,
                    attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                    where: {
                        ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                        ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                        ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                    },
                }]
            });

            let validAppUserIds = appUsersData.map(item => item.appUser.personId);

            if (loginPlatformType == 'college') {
                const { rows: collegeUsers, count: total } = await db.InstCollegeUser.findAndCountAll({
                    include: [
                        // {
                        //     model: AppUser, as: 'appUser',
                        //     required: true,
                        //     attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                        //     where: {
                        //         ...(search && {
                        //             [Op.or]: [
                        //                 { firstName: { [Op.like]: `%${search}%` } },
                        //                 { lastName: { [Op.like]: `%${search}%` } },
                        //             ],
                        //         }),
                        //         ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                        //         ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                        //         ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                        //     },
                        // },
                        {
                            model: db.InstCollegeDegree,
                            as: 'degree',
                            attributes: ['degreeId', 'degreeName']
                        },
                        {
                            model: db.InstUserEmployment,
                            as: "employments",
                            required: (jobArray.length > 0 || companyArray.length > 0) ? true : false,
                            where: {
                                ...(jobArray.length > 0 && { jobTitle: { [Op.in]: jobArray } }),
                                ...(companyArray.length > 0 && { companyName: { [Op.in]: companyArray } }),
                            }
                        },
                        {
                            model: db.InstUserEducation,
                            required: false,
                            as: "educations",
                            // where: {
                            //     ...(deptIdArray.length > 0 && { department: { [Op.in]: deptIdArray } }),
                            //     ...(degreeIdArray.length > 0 && { degree: { [Op.in]: degreeIdArray } }),
                            //     ...(passoutYearArray.length > 0 && { passoutYear: { [Op.in]: passoutYearArray } }),
                            // }
                        },
                        {
                            model: db.InstCollegeDepartment,
                            as: 'department',
                            attributes: ['deptId', 'deptName'],
                            required: (deptIdArray.length > 0) ? true : false,
                            where: {
                                ...(deptIdArray.length > 0 && { deptName: { [Op.in]: deptIdArray } })
                            }
                        }
                    ],
                    where: {
                        userSeqId: {
                            [Op.notIn]: [
                                getInstOrgUserLogin.userSeqId,
                                // ...connectedIds
                            ]
                        },
                        personId: {
                            [Op.in]: validAppUserIds
                        },
                        ...(search && {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } },
                            ],
                        }),
                        ...(passoutYearArray.length > 0 && { passoutYear: { [Op.in]: passoutYearArray } }),
                        orgId: orgId,
                        status: 'accepted',
                    },
                    offset,
                    limit: parseInt(limit),
                    order
                });

                const pagination = {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(total / limit),
                };

                const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
                let collegeUsersData = collegeUsers;
                collegeUsersData = await Promise.all(
                    collegeUsersData.map(async (colgUser) => {
                        let user = colgUser.toJSON();

                        const fetchData = appUsersData.find(
                            item => item.personId === user.personId && item.orgId === user.orgId
                        );

                        const connection = connections.find(conn => {
                            return conn.orgId === user.orgId &&
                                (
                                    (conn.personId === user.userSeqId && conn.connxPersonId === getInstOrgUserLogin.userSeqId) ||
                                    (conn.connxPersonId === user.userSeqId && conn.personId === getInstOrgUserLogin.userSeqId)
                                );
                        });

                        let connectionObj = null;
                        if (connection) {
                            connectionObj = {
                                ...connection.dataValues,
                                isFriendRequest: connection.personId !== getInstOrgUserLogin.userSeqId
                            };
                        }

                        return {
                            ...user,
                            connectionObj: connectionObj,
                            appUser: fetchData ? fetchData.appUser : null,
                            profileUrl: user.profileUrl ? `${basePath}${user.profileUrl}` : null
                        };
                    })
                );

                return {
                    success: true,
                    data: collegeUsersData,
                    pagination,
                };
            } else {
                const { rows: organisationUsers, count: total } = await db.InstOrgUser.findAndCountAll({
                    // include: [
                    //     {
                    //         model: AppUser,
                    //         as: 'appUser',
                    //         required: true,
                    //         attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                    //         where: {
                    //             ...(search && {
                    //                 [Op.or]: [
                    //                     { firstName: { [Op.like]: `%${search}%` } },
                    //                     { lastName: { [Op.like]: `%${search}%` } },
                    //                 ],
                    //             }),
                    //             ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                    //             ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                    //             ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                    //         }
                    //     }
                    // ],
                    where: {
                        userSeqId: {
                            [Op.notIn]: [
                                getInstOrgUserLogin.userSeqId,
                                // ...connectedIds
                            ]
                        },
                        personId: {
                            [Op.in]: validAppUserIds
                        },
                        ...(search && {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } },
                            ],
                        }),
                        status: 'accepted',
                        orgId: orgId,
                        ...(jobArray.length > 0 && { job: { [Op.in]: jobArray } }),
                        ...(companyArray.length > 0 && { company: { [Op.in]: companyArray } }),
                    },
                    offset,
                    limit: parseInt(limit),
                    order
                });

                let organisationUsersData = organisationUsers;
                const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

                organisationUsersData = await Promise.all(
                    organisationUsersData.map(async (orgUser) => {
                        const user = orgUser.toJSON();
                        const fetchData = appUsersData.find(
                            item => item.personId === user.personId && item.orgId === user.orgId
                        );

                        const connection = connections.find(conn => {
                            return conn.orgId === user.orgId &&
                                (
                                    (conn.personId === user.userSeqId && conn.connxPersonId === getInstOrgUserLogin.userSeqId) ||
                                    (conn.connxPersonId === user.userSeqId && conn.personId === getInstOrgUserLogin.userSeqId)
                                );
                        });

                        let connectionObj = null;
                        if (connection) {
                            connectionObj = {
                                ...connection.dataValues,
                                isFriendRequest: connection.personId !== getInstOrgUserLogin.userSeqId
                            };
                        }

                        return {
                            ...user,
                            connectionObj: connectionObj,
                            appUser: fetchData ? fetchData.appUser : null,
                            profileUrl: user.profileUrl ? `${baseUrl}${user.profileUrl}` : null
                        };
                    })
                );

                const pagination = {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(total / limit),
                };

                return {
                    success: true,
                    data: organisationUsersData,
                    pagination,
                };
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async sendNetworkRequest(req, res) {
        const { userSeqId } = req.body;
        const { personId, orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            const isConnectionUserExist = await db.InstOrgUser.findOne({ where: { userSeqId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { userSeqId, orgId: orgId } });

            if (!isConnectionUserExist) {
                throw new CustomError(userApiResponses.network.INVALID_USER_ID, StatusCodes.BAD_REQUEST);
            }

            const isRequestExist = await db.InstUserConnection.findOne({
                where: {
                    [Op.or]: [
                        { connxPersonId: userSeqId, personId: getInstOrgUserLogin.userSeqId },
                        { connxPersonId: getInstOrgUserLogin.userSeqId, personId: userSeqId },
                    ],
                    orgId: orgId
                }
            });
            if (isRequestExist) {
                throw new CustomError(userApiResponses.network.ALREADY_REQUEST_SEND, StatusCodes.BAD_REQUEST);
            }

            isConnectionUserExist.isNetworkNotificationAllowed && await sendPushNotifications(isConnectionUserExist.userSeqId,
                'Network Connection request',
                getInstOrgUserLogin?.firstName + ' ' + getInstOrgUserLogin?.lastName + ' has sent you a request to connect. View their profile and accept or decline',
                { personId: getInstOrgUserLogin?.userSeqIds }, req.db);

            const createdData = await db.InstUserConnection.create({
                connxPersonId: userSeqId, personId: getInstOrgUserLogin.userSeqId, orgId
            });

            await db.InstUserNotification.create({
                orgId: orgId,
                notificationType: 'newNetworkConnectionRequest',
                notificationIdentifier: createdData.seqId,
                personId: isConnectionUserExist.userSeqId,
                senderId: getInstOrgUserLogin.userSeqId
            });

            await db.InstUserNotification.update(
                { notificationIdentifier: createdData.seqId },
                {
                    where: {
                        orgId,
                        notificationType: 'newNetworkConnectionRequest',
                        [Op.or]: [
                            {
                                personId: isConnectionUserExist.userSeqId,
                                senderId: getInstOrgUserLogin.userSeqId
                            },
                            {
                                personId: getInstOrgUserLogin.userSeqId,
                                senderId: isConnectionUserExist.userSeqId
                            }
                        ]
                    }
                }
            );

            return { data: createdData };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async acceptNetworkRequest(req, res) {
        const { userSeqId } = req.body;
        const { personId, orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            const isConnectionUserExist = await db.InstOrgUser.findOne({ where: { userSeqId } }) ||
                await db.InstCollegeUser.findOne({ where: { userSeqId } });

            if (!isConnectionUserExist) {
                throw new CustomError(userApiResponses.network.INVALID_USER_ID, StatusCodes.BAD_REQUEST);
            }

            const connectionRequest = await db.InstUserConnection.findOne({
                where: {
                    connxPersonId: getInstOrgUserLogin.userSeqId,
                    personId: userSeqId,
                    orgId: orgId,
                    status: {
                        [Op.or]: ['accepted', 'pending']
                    }
                }
            });
            if (!connectionRequest) {
                throw new CustomError(userApiResponses.network.REQUEST_NOT_FOUND, StatusCodes.BAD_REQUEST);
            } else if (connectionRequest.status == 'accepted') {
                throw new CustomError(userApiResponses.network.REQUEST_ALREADY_ACCEPTED, StatusCodes.BAD_REQUEST);
            }

            isConnectionUserExist.isNetworkNotificationAllowed && await sendPushNotifications(isConnectionUserExist.userSeqId,
                'Connection Request Accepted',
                getInstOrgUserLogin?.firstName + ' ' + getInstOrgUserLogin?.lastName + ' has accepted your connection request. You’re now connected!',
                { personId: getInstOrgUserLogin?.userSeqIds }, req.db);

            await db.InstUserNotification.create({
                orgId: orgId,
                notificationType: 'acceptNetworkConnectionRequest',
                notificationIdentifier: connectionRequest.seqId,
                personId: isConnectionUserExist.userSeqId,
                senderId: getInstOrgUserLogin.userSeqId
            });

            await db.InstUserNotification.update(
                { notificationIdentifier: connectionRequest.seqId },
                {
                    where: {
                        orgId,
                        notificationType: 'newNetworkConnectionRequest',
                        [Op.or]: [
                            {
                                personId: isConnectionUserExist.userSeqId,
                                senderId: getInstOrgUserLogin.userSeqId
                            },
                            {
                                personId: getInstOrgUserLogin.userSeqId,
                                senderId: isConnectionUserExist.userSeqId
                            }
                        ]
                    }
                }
            );

            connectionRequest.status = 'accepted';
            await connectionRequest.save();

            return { data: connectionRequest };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async withdrawNetworkRequest(req, res) {
        const { userSeqId } = req.body;
        const { personId, orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            const isConnectionUserExist = await db.InstOrgUser.findOne({ where: { userSeqId } }) ||
                await db.InstCollegeUser.findOne({ where: { userSeqId } });

            if (!isConnectionUserExist) {
                throw new CustomError(userApiResponses.network.INVALID_USER_ID, StatusCodes.BAD_REQUEST);
            }

            const connectionRequest = await db.InstUserConnection.findOne({
                where: {
                    personId: getInstOrgUserLogin.userSeqId,
                    connxPersonId: userSeqId,
                    orgId: orgId,
                    status: {
                        [Op.or]: ['rejected', 'pending']
                    }
                }
            });
            if (!connectionRequest) {
                throw new CustomError(userApiResponses.network.REQUEST_NOT_FOUND, StatusCodes.BAD_REQUEST);
            }

            await db.InstUserConnection.destroy({
                where: {
                    seqId: connectionRequest.seqId
                }
            });

            return true;

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async rejectNetworkRequest(req, res) {
        const { userSeqId } = req.body;
        const { personId, orgId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            const isConnectionUserExist = await db.InstOrgUser.findOne({ where: { userSeqId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { userSeqId, orgId } });

            if (!isConnectionUserExist) {
                throw new CustomError(userApiResponses.network.INVALID_USER_ID, StatusCodes.BAD_REQUEST);
            }

            const connectionRequest = await db.InstUserConnection.findOne({
                where: {
                    connxPersonId: getInstOrgUserLogin.userSeqId,
                    personId: userSeqId,
                    orgId: orgId,
                    status: {
                        [Op.or]: ['rejected', 'pending']
                    }
                }
            });

            if (!connectionRequest) {
                throw new CustomError(userApiResponses.network.REQUEST_NOT_FOUND, StatusCodes.BAD_REQUEST);
            } else if (connectionRequest.status == 'rejected') {
                throw new CustomError(userApiResponses.network.REQUEST_ALREADY_REJECTED, StatusCodes.BAD_REQUEST);
            }

            await db.InstUserConnection.destroy({
                where: {
                    seqId: connectionRequest.seqId
                }
            });

            return true;

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getMyNetwork(req, res) {
        let {
            page = 1,
            limit = 4,
            search = '',
            job,
            company,
            degreeId,
            deptId,
            city,
            state,
            country,
            passoutYear,
            sortBy,
            sortOrder
        } = req.body;
        page = Number(page);
        limit = Number(limit);
        const offset = (page - 1) * limit;
        const { personId, orgId, orgType } = req.loggedInUser;

        const jobArray = job ? job.split(',').map(j => j.trim()) : [];
        const companyArray = company ? company.split(',').map(c => c.trim()) : [];
        const degreeIdArray = degreeId ? degreeId.split(',').map(c => c.trim()) : [];
        const deptIdArray = deptId ? deptId.split(',').map(c => c.trim()) : [];
        const cityArray = city ? city.split(',').map(c => c.trim()) : [];
        const stateArray = state ? state.split(',').map(c => c.trim()) : [];
        const countryArray = country ? country.split(',').map(c => c.trim()) : [];
        const passoutYearArray = passoutYear ? passoutYear.split(',').map(c => parseInt(c.trim())) : [];

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({
                where: { personId: personId, orgId: orgId }
            }) || await db.InstCollegeUser.findOne({
                where: { personId: personId, orgId: orgId }
            });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            let loginPlatformType = orgType;
            const connections = await db.InstUserConnection.findAll({
                where: {
                    orgId,
                    status: 'accepted',
                    [Op.or]: [
                        { personId: getInstOrgUserLogin.userSeqId },
                        { connxPersonId: getInstOrgUserLogin.userSeqId },
                    ],
                },
            });

            const connectedIds = connections.map((connection) => {
                return connection.personId === getInstOrgUserLogin.userSeqId
                    ? connection.connxPersonId
                    : connection.personId;
            });

            let { rows: appUsersData, count: totalAppUsersData } = await UserAssociation.findAndCountAll({
                where: { orgId, status: 'accepted' },
                include: [{
                    model: AppUser, as: 'appUser',
                    required: true,
                    attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                    where: {
                        ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                        ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                        ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                    },
                }]
            });

            let validAppUserIds = appUsersData.map(item => item.appUser.personId);

            const order = [];
            if (sortBy === 'firstName') {
                order.push(['firstName', sortOrder || 'ASC']);
            } else if (sortBy === 'passoutYear' && loginPlatformType == 'college') {
                order.push(['passoutYear', sortOrder || 'ASC']);
            } else if (sortBy === 'newUser') {
                order.push(['userSeqId', sortOrder || 'ASC']);
            }

            let pagination = {
                total: 0,
                page,
                limit,
            };
            let usersData = [];
            if (connectedIds.length && loginPlatformType == 'organisation') {
                const { rows: organisationUsersData, count: total } = await db.InstOrgUser.findAndCountAll({
                    // include: [
                    //     {
                    //         model: AppUser,
                    //         as: 'appUser',
                    //         attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                    //         where: {
                    //             ...(search && {
                    //                 [Op.or]: [
                    //                     { firstName: { [Op.like]: `%${search}%` } },
                    //                     { lastName: { [Op.like]: `%${search}%` } },
                    //                 ],
                    //             }),
                    //             ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                    //             ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                    //             ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                    //         }
                    //     },
                    // ],
                    where: {
                        userSeqId: {
                            [Op.in]: connectedIds,
                        },
                        personId: {
                            [Op.in]: validAppUserIds
                        },
                        ...(search && {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } },
                            ],
                        }),
                        status: 'accepted',
                        orgId,
                        ...(jobArray.length > 0 && { job: { [Op.in]: jobArray } }),
                        ...(companyArray.length > 0 && { company: { [Op.in]: companyArray } }),
                    },
                    offset,
                    limit: parseInt(limit),
                    order
                });

                usersData = organisationUsersData;
                pagination = {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                };
            } else if (connectedIds.length && loginPlatformType == 'college') {
                const { rows: collegeUsers, count: total } = await db.InstCollegeUser.findAndCountAll({
                    include: [
                        // {
                        //     model: AppUser, as: 'appUser',
                        //     attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                        //     where: {
                        //         ...(search && {
                        //             [Op.or]: [
                        //                 { firstName: { [Op.like]: `%${search}%` } },
                        //                 { lastName: { [Op.like]: `%${search}%` } },
                        //             ]
                        //         }),
                        //         ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                        //         ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                        //         ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                        //     }
                        // },
                        {
                            model: db.InstUserEmployment,
                            as: "employments",
                            required: (jobArray.length > 0 || companyArray.length > 0) ? true : false,
                            where: {
                                ...(jobArray.length > 0 && { jobTitle: { [Op.in]: jobArray } }),
                                ...(companyArray.length > 0 && { companyName: { [Op.in]: companyArray } }),
                            }
                        },
                        {
                            model: db.InstUserEducation,
                            as: 'educations',
                            required: false,
                            // where: {
                            //     ...(deptIdArray.length > 0 && { department: { [Op.in]: deptIdArray } }),
                            //     ...(degreeIdArray.length > 0 && { degree: { [Op.in]: degreeIdArray } }),
                            //     ...(passoutYearArray.length > 0 && { passoutYear: { [Op.in]: passoutYearArray } }),
                            // }
                        },
                        {
                            model: db.InstCollegeDegree,
                            as: 'degree',
                            attributes: ['degreeId', 'degreeName']
                        },
                        {
                            model: db.InstCollegeDepartment,
                            as: 'department',
                            attributes: ['deptId', 'deptName'],
                            required: (deptIdArray.length > 0) ? true : false,
                            where: {
                                ...(deptIdArray.length > 0 && { deptName: { [Op.in]: deptIdArray } }),
                            }
                        }
                    ],
                    where: {
                        userSeqId: { [Op.in]: connectedIds },
                        personId: {
                            [Op.in]: validAppUserIds
                        },
                        ...(search && {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } },
                            ],
                        }),
                        ...(passoutYearArray.length > 0 && { passoutYear: { [Op.in]: passoutYearArray } }),
                        status: 'accepted',
                        orgId,
                    },
                    offset,
                    limit: parseInt(limit),
                    order,
                });

                usersData = collegeUsers;
                pagination = {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                };

            }

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            usersData = usersData.map((instUser) => {
                let user = instUser.toJSON();
                const fetchData = appUsersData.find(
                    item => item.personId === user.personId && item.orgId === user.orgId
                );

                return {
                    ...user,
                    appUser: fetchData ? fetchData.appUser : null,
                    profileUrl: user.profileUrl ? `${basePath}${user.profileUrl}` : null
                };
            });

            return {
                success: true,
                data: usersData,
                pagination,
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getNetworkInvitation(req, res) {
        let {
            page = 1,
            limit = 4,
            search,
            job,
            company,
            degreeId,
            deptId,
            city,
            state,
            country,
            passoutYear,
            sortBy,
            sortOrder,
            invitationType = 'send'
        } = req.body;
        page = Number(page);
        limit = Number(limit);
        const offset = (page - 1) * limit;

        const jobArray = job ? job.split(',').map(j => j.trim()) : [];
        const companyArray = company ? company.split(',').map(c => c.trim()) : [];
        const degreeIdArray = degreeId ? degreeId.split(',').map(c => c.trim()) : [];
        const deptIdArray = deptId ? deptId.split(',').map(c => c.trim()) : [];
        const cityArray = city ? city.split(',').map(c => c.trim()) : [];
        const stateArray = state ? state.split(',').map(c => c.trim()) : [];
        const countryArray = country ? country.split(',').map(c => c.trim()) : [];
        const passoutYearArray = passoutYear ? passoutYear.split(',').map(c => parseInt(c.trim())) : [];

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const { personId, orgId, orgType } = req.loggedInUser;
            const getInstOrgUserLogin = await db.InstOrgUser.findOne({
                where: { personId: personId, orgId: orgId }
            }) || await db.InstCollegeUser.findOne({
                where: { personId: personId, orgId: orgId },
            });

            if (!getInstOrgUserLogin) {
                throw new CustomError(userApiResponses.network.USER_UNABLE_ACCESS, StatusCodes.BAD_REQUEST);
            }

            const userSeqId = getInstOrgUserLogin.userSeqId;
            let loginPlatformType = orgType;
            const pendingConnections = await db.InstUserConnection.findAll({
                where: {
                    orgId,
                    status: 'pending',
                    ...(invitationType == 'send' && { personId: userSeqId }),
                    ...(invitationType == 'received' && { connxPersonId: userSeqId }),
                },
            });

            const sentInvitations = invitationType == 'send' ? pendingConnections
                .filter((connection) => connection.personId === userSeqId)
                .map((connection) => connection.connxPersonId) : [];

            const receivedInvitations = invitationType == 'received' ? pendingConnections
                .filter((connection) => connection.connxPersonId === userSeqId)
                .map((connection) => connection.personId) : [];

            const connectedIds = [...sentInvitations, ...receivedInvitations];
            const order = [];
            if (sortBy === 'firstName') {
                order.push(['firstName', sortOrder || 'ASC']);
            } else if (sortBy === 'passoutYear' && loginPlatformType == 'college') {
                order.push(['passoutYear', sortOrder || 'ASC']);
            } else if (sortBy === 'newUser') {
                order.push(['userSeqId', sortOrder || 'ASC']);
            }

            let { rows: appUsersData, count: totalAppUsersData } = await UserAssociation.findAndCountAll({
                where: { orgId, status: 'accepted' },
                include: [{
                    model: AppUser, as: 'appUser',
                    required: true,
                    attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                    where: {
                        ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                        ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                        ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                    },
                }]
            });

            let validAppUserIds = appUsersData.map(item => item.appUser.personId);

            let pagination = {
                total: 0,
                page,
                limit,
            };
            let usersData = [];

            if (connectedIds.length && loginPlatformType == 'organisation') {
                const { rows: organisationUsersData, count: total } = await db.InstOrgUser.findAndCountAll({
                    // include: [
                    //     {
                    //         model: AppUser,
                    //         as: 'appUser',
                    //         attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                    //         where: {
                    //             ...(search && {
                    //                 [Op.or]: [
                    //                     { firstName: { [Op.like]: `%${search}%` } },
                    //                     { lastName: { [Op.like]: `%${search}%` } },
                    //                 ],
                    //             }),
                    //             ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                    //             ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                    //             ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                    //         }
                    //     },
                    // ],
                    where: {
                        userSeqId: {
                            [Op.in]: connectedIds,
                        },
                        personId: {
                            [Op.in]: validAppUserIds
                        },
                        ...(search && {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } },
                            ],
                        }),
                        status: 'accepted',
                        orgId,
                        ...(jobArray.length > 0 && { job: { [Op.in]: jobArray } }),
                        ...(companyArray.length > 0 && { company: { [Op.in]: companyArray } }),
                    },
                    offset,
                    limit: parseInt(limit),
                    order
                });

                usersData = organisationUsersData;
                pagination = {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                };

            } else if (connectedIds.length && loginPlatformType == 'college') {
                const { rows: collegeUsers, count: total } = await db.InstCollegeUser.findAndCountAll({
                    include: [
                        // {
                        //     model: AppUser, as: 'appUser',
                        //     attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                        //     where: {
                        //         ...(search && {
                        //             [Op.or]: [
                        //                 { firstName: { [Op.like]: `%${search}%` } },
                        //                 { lastName: { [Op.like]: `%${search}%` } },
                        //             ],
                        //         }),
                        //         ...(cityArray.length > 0 && { city: { [Op.in]: cityArray } }),
                        //         ...(stateArray.length > 0 && { state: { [Op.in]: stateArray } }),
                        //         ...(countryArray.length > 0 && { country: { [Op.in]: countryArray } }),
                        //     },
                        // },
                        {
                            model: db.InstUserEmployment,
                            as: "employments",
                            required: (jobArray.length > 0 || companyArray.length > 0) ? true : false,
                            where: {
                                ...(jobArray.length > 0 && { jobTitle: { [Op.in]: jobArray } }),
                                ...(companyArray.length > 0 && { companyName: { [Op.in]: companyArray } }),
                            }
                        },
                        {
                            model: db.InstUserEducation,
                            // required: (deptIdArray.length > 0 || degreeIdArray.length > 0 || passoutYearArray.length > 0) ? true : false,
                            as: "educations",
                            // where: {
                            //     ...(deptIdArray.length > 0 && { department: { [Op.in]: deptIdArray } }),
                            //     ...(degreeIdArray.length > 0 && { degree: { [Op.in]: degreeIdArray } }),
                            //     ...(passoutYearArray.length > 0 && { passoutYear: { [Op.in]: passoutYearArray } }),
                            // }
                        },
                        {
                            model: db.InstCollegeDegree,
                            as: 'degree',
                            attributes: ['degreeId', 'degreeName']
                        },
                        {
                            model: db.InstCollegeDepartment,
                            as: 'department',
                            attributes: ['deptId', 'deptName'],
                            required: (deptIdArray.length > 0) ? true : false,
                            where: {
                                ...(deptIdArray.length > 0 && { deptName: { [Op.in]: deptIdArray } }),
                            }
                        }
                    ],
                    where: {
                        userSeqId: {
                            [Op.in]: connectedIds,
                        },
                        personId: {
                            [Op.in]: validAppUserIds
                        },
                        ...(search && {
                            [Op.or]: [
                                { firstName: { [Op.like]: `%${search}%` } },
                                { lastName: { [Op.like]: `%${search}%` } },
                            ],
                        }),
                        ...(passoutYearArray.length > 0 && { passoutYear: { [Op.in]: passoutYearArray } }),
                        status: 'accepted',
                        orgId: orgId,
                    },
                    offset,
                    limit: parseInt(limit),
                    order
                });

                usersData = collegeUsers;
                pagination = {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                };

            }

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            usersData = usersData.map((instUser) => {
                let user = instUser.toJSON();
                const fetchData = appUsersData.find(
                    item => item.personId === user.personId && item.orgId === user.orgId
                );

                return {
                    ...user,
                    appUser: fetchData ? fetchData.appUser : null,
                    profileUrl: user.profileUrl ? `${basePath}${user.profileUrl}` : null
                };
            });

            return {
                success: true,
                data: usersData,
                pagination,
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },
}

module.exports = networkServices;