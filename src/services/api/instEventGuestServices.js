const { Op } = require('sequelize');
const { uploadDir } = require('../../constant');
const {
    AppUser,
    OrgDetail,
} = require('../../models');
import { sendOrgAdminNotification } from '../../helpers/admin-service';
const CustomError = require('../../utils/customError');
const fs = require('fs');
const QRCode = require('qrcode');
const path = require('path');
const { userApiResponses } = require('../../constant/userApiResponses');
const { sequelize } = require('../../models');

async function generateQRCode(value, guestId, randomString) {
    const qrCodeFileName = `qrcode_${guestId}_${randomString}.png`;
    const qrDir = path.join(__dirname, '../../../' + uploadDir.UPLOAD_DIR + '/' + uploadDir.INST_EVENT_QR_CODE_DIR); // Store in uploads/qr_codes
    if (!fs.existsSync(qrDir)) {
        fs.mkdirSync(qrDir, { recursive: true });
    }

    const qrCodePath = path.join(qrDir, qrCodeFileName);

    await QRCode.toFile(qrCodePath, value, {
        color: { dark: '#000', light: '#fff' }
    });

    return qrCodeFileName;
}


async function generateRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

const instEventGuestServices = {

    async addEventGuest(req, res, next, isAdmin = false) {
        let { guests, eventId, promoCode } = req.body;
        let { personId, orgId, orgAdminId } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const eventData = await db.InstOrgEvent.findOne({ where: { eventId } });
            if (!eventData) {
                throw new CustomError(userApiResponses.instEvent.INVALID_EVENT_ID, StatusCodes.BAD_REQUEST);
            }

            if (eventData && promoCode && eventData.promoCode !== promoCode) {
                throw new CustomError(userApiResponses.instEvent.INVALID_PROMOCODE, StatusCodes.BAD_REQUEST);
            }

            let getInstOrgUserData = null;
            if (!isAdmin) {
                getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                    await db.InstCollegeUser.findOne({ where: { personId, orgId } });

                if (!getInstOrgUserData) {
                    throw new CustomError(userApiResponses.instEventGuest.INVALID_PERSON_ID, StatusCodes.BAD_REQUEST);
                }
            }

            if (eventData.isReusable) {
                let isPromoCodeUsed = await db.InstEventOrderHistory.count({
                    where: {
                        eventId,
                        isOrderByAdmin: isAdmin,
                        orderBy: getInstOrgUserData?.userSeqId,
                        discountAmount: { [Op.gt]: 0 }
                    }
                });

                if (isPromoCodeUsed > 0) {
                    throw new CustomError(userApiResponses.instEvent.PROMOCODE_IS_NOT_REUSABLE, StatusCodes.BAD_REQUEST);
                }
            }

            if (eventData.isCloseRegistration) {
                throw new CustomError(userApiResponses.instEvent.REGISTRATION_CLOSED, StatusCodes.BAD_REQUEST);
            }

            if (guests) {
                guests = Array.isArray(guests) ? guests : [guests];
                guests = guests.map(guest => (typeof guest === "string" ? JSON.parse(guest) : guest));
            } else {
                guests = [];
            }

            const validPersonId = isAdmin ? orgAdminId : getInstOrgUserData?.userSeqId;
            guests.forEach(guest => {
                if (guest.personId && Number(guest.personId) !== validPersonId) {
                    throw new CustomError(userApiResponses.instEventGuest.INVALID_PERSON_ID, StatusCodes.BAD_REQUEST);
                }
            });

            const ticketsMap = new Map();
            guests.forEach(guest => {
                if (!ticketsMap.has(guest.ticketId)) {
                    ticketsMap.set(guest.ticketId, []);
                }
                ticketsMap.get(guest.ticketId).push(guest);
            });

            const transaction = await sequelize.transaction();
            try {
                let totalAmount = 0;
                let discountAmount = 0;
                let discountValue = eventData.discountValue;
                let netAmount = 0;
                let isDiscountInPercentage = eventData.isDiscountInPercentage;

                for (const [ticketId, guestsForTicket] of ticketsMap.entries()) {
                    const eventTicket = await db.InstEventTicket.findOne({ where: { ticketId, eventId }, transaction });

                    if (!eventTicket) {
                        throw new CustomError(userApiResponses.instEventGuest.INVALID_TICKET_ID, StatusCodes.BAD_REQUEST);
                    }

                    const remainingQuantity = eventTicket.remainingQuantity || 0;
                    const newRemainingQuantity = remainingQuantity - guestsForTicket.length;

                    if (newRemainingQuantity < 0) {
                        throw new CustomError(userApiResponses.instEventGuest.GUEST_LIMIT_EXCEEDED, StatusCodes.BAD_REQUEST);
                    }

                    ticketsMap.set(ticketId, { guests: guestsForTicket, price: eventTicket.price });
                    totalAmount += eventTicket.price * guestsForTicket.length;
                }

                if (discountValue > 0) {
                    if (isDiscountInPercentage) {
                        discountAmount = (totalAmount * discountValue) / 100;
                    } else {
                        discountAmount = discountValue;
                    }
                }

                netAmount = totalAmount - discountAmount;
                const orderHistory = await db.InstEventOrderHistory.create({
                    eventId,
                    orderBy: validPersonId,
                    totalAmount,
                    discountAmount,
                    netAmount,
                    orgId,
                    isOrderByAdmin: isAdmin,
                    status: 'completed',
                    paymentType: 'stripe',
                    transactionId: null
                }, { transaction });

                let createdGuestsResults = [];
                for (const [ticketId, { guests, price }] of ticketsMap.entries()) {

                    const eventTicket = await db.InstEventTicket.findOne({ where: { ticketId, eventId }, transaction });
                    const newRemainingQuantity = eventTicket.remainingQuantity - guests.length;

                    await db.InstEventTicket.update(
                        { remainingQuantity: newRemainingQuantity },
                        { where: { ticketId, eventId }, transaction }
                    );

                    createdGuestsResults = await Promise.allSettled(
                        guests.map(async (guest) => {
                            const createdGuest = await db.InstEventGuestDetail.create({
                                firstName: guest.firstName,
                                lastName: guest.lastName,
                                userEmail: guest.userEmail || null,
                                phone: guest.phone,
                                isAddedByAdmin: isAdmin,
                                phoneCountry: guest.phoneCountry,
                                ticketId: guest.ticketId,
                                addedBy: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId,
                                eventId,
                                personId: guest.personId || null,
                                companyName: guest.companyName,
                                jobTitle: guest.jobTitle,
                                eventOrderId: orderHistory.eventOrderId,
                                ticketPrice: price
                            }, { transaction });

                            const randomString = await generateRandomString(5);
                            const qrCodeValue = `GUEST_${createdGuest.eventGuestId}${randomString}`;
                            const qrCodeFileName = await generateQRCode(qrCodeValue, createdGuest.eventGuestId, randomString);
                            const qrCodePath = path.join(uploadDir.INST_EVENT_QR_CODE_DIR, qrCodeFileName);

                            await db.InstEventGuestDetail.update(
                                { qrCodeImage: qrCodePath, qrCode: qrCodeValue },
                                { where: { eventGuestId: createdGuest.eventGuestId }, transaction }
                            );

                            return createdGuest.eventGuestId;
                        })
                    );
                }

                // !isAdmin ? await InstAdminNotification.create({
                //     orgId,
                //     notificationType: 'eventBookByUser',
                //     notificationIdentifier: orderHistory.eventOrderId
                // }) : null;
                isAdmin ? await sendOrgAdminNotification(req, res, orgId, {
                    orgId,
                    notificationType: 'eventBookByUser',
                    notificationIdentifier: orderHistory.eventOrderId
                }) : null;

                const createdGuests = createdGuestsResults
                    .filter(result => result.status === "fulfilled" && result.value)
                    .map(result => result.value);

                const updatedGuests = await db.InstEventGuestDetail.findAll({
                    where: { eventGuestId: createdGuests },
                    transaction
                });

                updatedGuests.forEach(guest => {
                    guest.qrCodeImage = path.join(process.env.BASE_URL, uploadDir.UPLOAD_DIR, guest.qrCodeImage);
                });

                await transaction.commit();
                !isAdmin ? await db.UserActivity.create({
                    personId: getInstOrgUserData.userSeqId,
                    activityType: 'eventGuestRegister',
                    activityTypeIdentifier: orderHistory.eventOrderId,
                    moduleType: 'event',
                    moduleId: eventId
                }) : null;

                return {
                    data: {
                        eventGuests: updatedGuests,
                        orderId: orderHistory.eventOrderId,
                        totalAmount,
                        discountAmount,
                        netAmount
                    }
                };
            } catch (error) {
                await transaction.rollback();
                throw error;
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getEventGuestByQrCode(req, res) {
        const { qrCode } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const eventGuests = await db.InstEventGuestDetail.findOne({
                where: { qrCode },
                include: [
                    {
                        model: db.InstOrgEvent,
                        as: "event",
                        required: false
                    },
                    {
                        model: db.InstEventTicket,
                        attributes: ["description", "quantity", "price", "categoryId"],
                        as: "ticket",
                        required: false,
                        include: [
                            {
                                model: db.InstEventCategory,
                                as: "category",
                                attributes: ["categoryId", "name"],
                                required: false,
                            }
                        ]
                    }]
            });

            if (!eventGuests) {
                throw new CustomError(userApiResponses.instEventGuest.INVALID_CODE);
            }
            eventGuests.qrCodeImage = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/${eventGuests.qrCodeImage}`;
            await db.InstEventGuestDetail.update({
                isGuestQrScanned: true
            }, {
                where: { eventGuestId: eventGuests.eventGuestId }
            });

            return {
                data: { events: eventGuests }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async scanMultipleEvents(req, res) {
        const { eventGuestIds, eventId } = req.body;

        const db = req.db;
        try {

            await db.InstEventGuestDetail.update({
                isGuestQrScanned: true
            }, {
                where: {
                    eventGuestId: { [Op.in]: eventGuestIds },
                    eventId: eventId
                }
            });

            let eventGuests = await db.InstEventGuestDetail.findAll({
                where: {
                    eventGuestId: { [Op.in]: eventGuestIds },
                    eventId
                }
            });
            return {
                data: { events: eventGuests }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getEventGuests(req, res, next) {
        const { page = 1, limit = 10, search = "", eventId } = req.query;
        const { orgId, personId, orgAdminId } = req.loggedInUser;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        let searchCondition = { eventId, personId: { [Op.ne]: null } };

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let searchConditionsArray = [];
            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } })
                || await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            if (search) {
                searchConditionsArray = [
                    { firstName: { [Op.like]: `%${search}%` } },
                    { lastName: { [Op.like]: `%${search}%` } },
                    { userEmail: { [Op.like]: `%${search}%` } },
                    { phone: { [Op.like]: `%${search}%` } },
                ];
            }

            if (searchConditionsArray.length > 0) {
                searchCondition[Op.or] = searchConditionsArray;
            }

            searchCondition.personId = { [Op.ne]: null };

            const { rows: events, count: total } = await db.InstEventGuestDetail.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                order: [['eventId', 'DESC']],
                offset,
                include: [
                    {
                        model: db.InstEventTicket,
                        attributes: ["description", "quantity", "price", "categoryId", "ticketId"],
                        as: "ticket",
                        required: false,
                        include: [
                            {
                                model: db.InstEventCategory,
                                as: "category",
                                attributes: ["categoryId", "name"],
                                required: false,
                            }
                        ]
                    },
                    {
                        model: organisationExist.orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser,
                        as: organisationExist.orgType === 'college' ? 'collegeUser' : 'orgUser',
                        attributes: organisationExist.orgType === 'college'
                            ? ['userSeqId', 'personId', 'profileUrl', 'orgId', 'passoutYear', 'userType']
                            : ['userSeqId', 'personId', 'profileUrl', 'orgId'],
                        include: [
                            organisationExist.orgType === 'college' && {
                                model: db.InstCollegeDegree,
                                as: 'degree',
                                attributes: ['degreeId', 'degreeName'],
                                required: false
                            },
                            organisationExist.orgType === 'college' && {
                                model: db.InstCollegeDepartment,
                                as: 'department',
                                attributes: ['deptId', 'deptName'],
                                required: false
                            },
                            organisationExist.orgType === 'college' && {
                                model: db.InstUserEmployment,
                                as: "employments",
                                required: false
                            },
                            organisationExist.orgType === 'college' && {
                                model: db.InstUserEducation,
                                as: "educations",
                                required: false
                            }
                        ].filter(Boolean)
                    }
                ]
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            const allConnections = await db.InstUserConnection.findAll({
                where: {
                    orgId: orgId,
                    [Op.or]: [
                        { personId: getInstOrgUserLogin.userSeqId },
                        { connxPersonId: getInstOrgUserLogin.userSeqId },
                    ],
                },
            });

            const connectionsMap = new Map();
            allConnections.forEach(conn => {
                const key = `${conn.personId}-${conn.connxPersonId}`;
                connectionsMap.set(key, conn);
            });

            const uniqueAttendeesMap = new Map();
            for (const item of events) {
                const personId = item.personId;

                if (!uniqueAttendeesMap.has(personId)) {
                    const { qrCode, qrCodeImage, ticket, ...attendeeData } = item.toJSON();
                    uniqueAttendeesMap.set(personId, {
                        ...attendeeData,
                    });
                }

                const attendee = uniqueAttendeesMap.get(personId);

                const connectionKey1 = `${getInstOrgUserLogin.userSeqId}-${personId}`;
                const connectionKey2 = `${personId}-${getInstOrgUserLogin.userSeqId}`;
                const networkConnection = connectionsMap.get(connectionKey1) || connectionsMap.get(connectionKey2) || null;

                if (networkConnection) {
                    if (networkConnection.personId == getInstOrgUserLogin.userSeqId && networkConnection.status == 'pending') {
                        attendee.networkConnectionStatus = 'withdraw';
                    } else if (networkConnection.connxPersonId == getInstOrgUserLogin.userSeqId && networkConnection.status == 'pending') {
                        attendee.networkConnectionStatus = 'accept';
                    } else if (networkConnection.status == 'accepted') {
                        attendee.networkConnectionStatus = 'connected';
                    }
                } else {
                    attendee.networkConnectionStatus = item.isAddedByAdmin || getInstOrgUserLogin.userSeqId == personId ? null : 'connect';
                }

                if (item.isAddedByAdmin) {
                    attendee.collegeUser = {};
                    attendee.orgUser = {};
                    attendee.adminData = {
                        firstName: organisationExist.adminFirstName,
                        lastName: organisationExist.adminLastName,
                        orgId: organisationExist.orgId,
                        orgName: organisationExist.orgName,
                        logo: organisationExist.logo ? `${basePath}/${organisationExist.logo}` : null
                    };
                } else {
                    const personIdToLookup = item?.collegeUser?.personId || item?.orgUser?.personId;

                    let appUser = null;
                    if (personIdToLookup) {
                        appUser = await AppUser.findOne({
                            where: { personId: personIdToLookup },
                            attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl']
                        });
                        appUser = appUser ? appUser.toJSON() : null;
                    }

                    attendee.collegeUser = item?.collegeUser ? {
                        ...item.collegeUser.toJSON(),
                        profileUrl: item.collegeUser?.profileUrl ? `${basePath}${item.collegeUser.profileUrl}` : null,
                        appUser,
                    } : null;

                    attendee.orgUser = item?.orgUser ? {
                        ...item.orgUser.toJSON(),
                        profileUrl: item.orgUser?.profileUrl ? `${basePath}${item.orgUser.profileUrl}` : null,
                        appUser,
                    } : null;
                }
            }

            const uniqueAttendees = Array.from(uniqueAttendeesMap.values());

            return {
                data: queryLimit ? {
                    eventList: uniqueAttendees,
                    total: uniqueAttendees.length,
                    totalPages: Math.ceil(uniqueAttendees.length / limit),
                    currentPage: Number(page),
                } : {
                    eventAttendesList: uniqueAttendees,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getEventTickets(req, res) {
        const { page = 1, limit = 10, eventId } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        let searchCondition = { eventId };

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const { rows: eventTickets, count: total } = await db.InstEventTicket.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                order: [['ticketId', 'DESC']],
                offset,
                include: [
                    {
                        model: db.InstEventCategory,
                        as: "category",
                        attributes: ["categoryId", "name"],
                        required: false,
                    }]
            });

            return {
                data: queryLimit ? {
                    eventTicketList: eventTickets,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    eventTicketList: eventTickets,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async registeredEvent(req, res, next, isAdmin = false) {
        let { personId, orgId, orgAdminId, orgType } = req.loggedInUser;
        const { page = 1, limit = 10, search = "" } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        let getInstOrgUserData = null;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            if (!isAdmin) {
                getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                    await db.InstCollegeUser.findOne({ where: { personId, orgId } })
                if (!getInstOrgUserData) {
                    throw new CustomError(userApiResponses.instEventGuest.INVALID_PERSON_ID);
                }
            }

            const eventGuestDetails = await db.InstEventGuestDetail.findAll({
                where: { personId: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId },
                attributes: ['eventId'],
                group: ['eventId']
            });

            const eventIds = eventGuestDetails.map(event => event.eventId);

            if (eventIds.length === 0) {
                return {
                    data: { registeredEvents: [] }
                }
            }

            let searchCondition = {
                eventId: eventIds,
                orgId,
                endDate: { [Op.gte]: new Date() }
            };
            if (search) {
                searchCondition[Op.or] = [
                    { name: { [Op.like]: `%${search}%` } },
                    { description: { [Op.like]: `%${search}%` } }
                ];
            }

            const { rows: registeredEvents, count: total } = await db.InstOrgEvent.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                offset,
                distinct: true,
                order: [['eventId', 'DESC']],
                include: [
                    {
                        model: db.InstEventSchedule,
                        as: "eventSchedule",
                        attributes: ["eventDate", "startTime", "endTime"],
                        required: false,
                    }
                ]
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            const eventsData = await Promise.all(
                registeredEvents.map(async (event) => {
                    let eventJSON = event.toJSON();

                    let lastFourAttendees = await db.InstEventGuestDetail.findAll({
                        where: { eventId: event.eventId, personId: { [Op.ne]: null } },
                        include: [{
                            model: orgType === "college" ? db.InstCollegeUser : db.InstOrgUser,
                            as: orgType === "college" ? "addedByCollegeUser" : "addedByOrgUser",
                            attributes: ["userSeqId", "profileUrl", "orgId", "firstName", "lastName"]
                        }],
                        order: [['eventGuestId', 'DESC']],
                        limit: 4
                    });

                    eventJSON.lastFourAttendees = lastFourAttendees.map(guest => {
                        const user = guest?.addedByCollegeUser || guest?.addedByOrgUser;
                        return user
                            ? {
                                userSeqId: user.userSeqId || null,
                                profileUrl: user.profileUrl ? `${basePath}${user.profileUrl}` : null,
                                firstName: user.firstName || '',
                                lastName: user.lastName || '',
                            }
                            : null;
                    }).filter(Boolean);

                    eventJSON.eventImage = eventJSON.eventImage ? basePath + eventJSON.eventImage : null;
                    eventJSON.agenda = eventJSON.agenda ? basePath + eventJSON.agenda : null;
                    eventJSON.privacyPolicyDoc = eventJSON.privacyPolicyDoc ? basePath + eventJSON.privacyPolicyDoc : null;
                    eventJSON.totalAttendeesCount = await db.InstEventGuestDetail.count({ where: { eventId: event.eventId } });
                    return eventJSON;
                })
            );

            return {
                data: queryLimit ? {
                    registeredEvents: eventsData,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    registeredEvents,
                    total
                }
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async guestExistOrNot(req, res) {
        const { userEmail, phone, phoneCountry, eventId, registerType = 'email' } = req.query;
        let isGuestDataExist = null;
        let guestExists = false;
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            if (registerType === 'email') {
                isGuestDataExist = await db.InstEventGuestDetail.findOne({
                    where: { userEmail, eventId }
                });
            } else {
                isGuestDataExist = await db.InstEventGuestDetail.findOne({
                    where: { phone, phoneCountry, eventId }
                });
            }

            if (isGuestDataExist) {
                guestExists = true;
            }

            return ({ guestExists });
        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    }

}

module.exports = instEventGuestServices;