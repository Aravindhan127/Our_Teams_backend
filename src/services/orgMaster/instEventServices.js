const { Op } = require('sequelize');
const { uploadDir } = require('../../constant');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const {
    OrgDetail,
    AppUser
} = require('../../models');
const CustomError = require('../../utils/customError');
const { userApiResponses } = require('../../constant/userApiResponses');
const { pushNotifications } = require('../../helpers/push-notification');

async function getEventData(req, res, db, eventId) {
    let eventData = await db.InstOrgEvent.findOne({
        where: { eventId },
        include: [
            {
                model: db.InstEventSchedule,
                as: "eventSchedule",
                attributes: ["eventDate", "startTime", "endTime"],
                required: false,
            },
            {
                model: db.InstEventTicket,
                as: "tickets",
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

    const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
    eventData.eventImage = eventData.eventImage ? basePath + eventData.eventImage : null;
    eventData.agenda = eventData.agenda ? basePath + eventData.agenda : null;
    eventData.privacyPolicyDoc = eventData.privacyPolicyDoc ? basePath + eventData.privacyPolicyDoc : null;

    return eventData;
}

const instEventServices = {

    async addEvent(req, res, next) {
        const { orgId, orgAdminId, orgType } = req.loggedInUser;
        let { name, description, startDate, endDate, city, state, country, address, latitude, longitude, promoCode, maxParticipants, isCloseRegistration, isStripeAllowed, isRazorpayAllowed, isPaypalAllowed, eventSchedules, tickets, isDiscountInPercentage, isReusable, discountValue, organizeBy, expireDate, isOneDayEvent,
            eventUrl,
            organiserEmail,
            organiserPhone,
            organiserPhoneCountryCd,
            zoomUrl,
            isVirtualEvent
        } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            let orgData = await OrgDetail.findOne({ where: { orgId } });

            let eventImage = await upload_file(req, res, next, "eventImage", uploadDir.INST_EVENT_MEDIA_DIR);
            if (!eventImage) {
                throw new CustomError(orgAdminAPIResponse.instEvent.EVENT_IMAGE_UPLOAD_FAILED, StatusCodes.BAD_REQUEST);
            }

            let privacyPolicyDoc = await upload_file(req, res, next, "privacyPolicyDoc", uploadDir.INST_EVENT_PRIVACY_POLICY_DIR);

            let agenda = await upload_file(req, res, next, "agenda", uploadDir.INST_EVENT_AGENDA_DIR);
            if (eventSchedules) {
                eventSchedules = Array.isArray(eventSchedules) ? eventSchedules : [eventSchedules];
                eventSchedules = eventSchedules.map(schedule =>
                    typeof schedule === "string" ? JSON.parse(schedule) : schedule
                );
            }
            const eventStartDate = new Date(startDate);
            const eventEndDate = new Date(endDate);
            if (eventSchedules && eventSchedules.length) {
                const invalidSchedules = eventSchedules.filter(schedule => {
                    const eventDate = new Date(schedule.eventDate);
                    return eventDate < eventStartDate || eventDate > eventEndDate;
                });

                if (invalidSchedules.length > 0) {
                    throw new CustomError(orgAdminAPIResponse.instEvent.INVALID_EVENT_SCHEDULE, StatusCodes.BAD_REQUEST);
                }
            }
            const finalEventImage = eventImage ? uploadDir.INST_EVENT_MEDIA_DIR + "/" + eventImage : null;
            const finalAgendaImage = agenda ? uploadDir.INST_EVENT_AGENDA_DIR + "/" + agenda : null;
            const finalPrivacyPolicyDoc = privacyPolicyDoc ? uploadDir.INST_EVENT_PRIVACY_POLICY_DIR + "/" + privacyPolicyDoc : null;

            const createdEventData = await db.InstOrgEvent.create({
                name,
                description,
                startDate,
                endDate,
                isOneDayEvent,
                city,
                state,
                country,
                address,
                latitude,
                longitude,
                promoCode,
                maxParticipants,
                isCloseRegistration,
                isStripeAllowed,
                zoomUrl,
                isVirtualEvent,
                isRazorpayAllowed,
                isPaypalAllowed,
                eventImage: finalEventImage,
                agenda: finalAgendaImage,
                privacyPolicyDoc: finalPrivacyPolicyDoc,
                orgAdminId,
                isDiscountInPercentage,
                isReusable,
                discountValue,
                organizeBy,
                expireDate,
                eventUrl,
                organiserEmail,
                organiserPhone,
                organiserPhoneCountryCd,
                orgId
            });
            if (!createdEventData) {
                throw new CustomError(orgAdminAPIResponse.INTERNAL_SERVER_ERROR, StatusCodes.BAD_REQUEST);
            }
            if (tickets) {
                tickets = Array.isArray(tickets) ? tickets : [tickets];
                tickets = tickets.map(ticket =>
                    typeof ticket === "string" ? JSON.parse(ticket) : ticket
                );
            }

            const eventTicket = await Promise.all(
                tickets.map(async (ticket) => {
                    const category = await db.InstEventCategory.findOne({ where: { categoryId: ticket.categoryId, orgId: orgId } });

                    if (!category) return null;

                    return {
                        eventId: createdEventData.eventId,
                        description: ticket.description,
                        price: ticket.price,
                        isPaid: ticket.isPaid,
                        quantity: ticket.quantity,
                        remainingQuantity: ticket.quantity,
                        categoryId: ticket.categoryId
                    };
                })
            );

            const filteredEventTickets = eventTicket.filter(ticket => ticket !== null);

            await db.InstEventTicket.bulkCreate(filteredEventTickets);

            if (eventSchedules && eventSchedules.length) {
                const schedules = eventSchedules.map((schedule) => ({
                    ...schedule,
                    eventId: createdEventData.eventId
                }));
                await db.InstEventSchedule.bulkCreate(schedules);
            }

            let eventData = await getEventData(req, res, db, createdEventData.eventId);

            // send push notification to users
            let validUsers = orgType == 'college' ? await db.InstCollegeUser.findAll({
                where: { status: 'accepted', isEventNotificationAllowed: true }
            }) : await db.InstOrgUser.findAll({
                where: { status: 'accepted', isEventNotificationAllowed: true }
            });

            let userSeqIds = validUsers.map(user => user.userSeqId);
            let userdeviceTokens = await db.InstUserDeviceToken.findAll({
                where: {
                    personId: {
                        [Op.in]: userSeqIds
                    }
                }
            });

            if (userdeviceTokens.length) {
                let deviceTokens = userdeviceTokens.map(user => user.deviceToken);
                await pushNotifications(
                    deviceTokens,
                    'New Event from ' + orgData.orgName,
                    orgData.orgName + ' just announced an event. Be sure to check it out and participate!', { campaignId: eventData.eventId });
            }
            // end notifications 

            return {
                data: { event: eventData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async getEvents(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", eventId, status, ticketType, filterDate } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);
        let searchCondition = { orgId };

        let eventFilterDate = filterDate ? new Date(filterDate) : new Date();
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            let statusCondition = {};
            if (filterDate) {
                statusCondition = {
                    startDate: eventFilterDate
                };
            } else {
                switch (status) {
                    case 'upcoming': {
                        statusCondition = {
                            [Op.or]: [
                                { startDate: { [Op.gte]: new Date() } },
                                {
                                    startDate: { [Op.lte]: new Date() },
                                    endDate: { [Op.gte]: new Date() }
                                }
                            ]
                        };
                        break;
                    }
                    case 'past':
                        statusCondition = {
                            endDate: { [Op.lt]: new Date() }
                        };
                        break;
                    case 'current':
                        statusCondition = {
                            startDate: { [Op.lte]: new Date() },
                            endDate: { [Op.gte]: new Date() }
                        };
                        break;
                }
            }

            let searchConditionsArray = [];
            if (search) {
                searchConditionsArray = [
                    { name: { [Op.like]: `%${search}%` } },
                    { address: { [Op.like]: `%${search}%` } },
                ];
            }

            if (searchConditionsArray.length > 0) {
                searchCondition[Op.or] = searchConditionsArray;
            }

            if (eventId) {
                searchCondition.eventId = eventId;
            }

            searchCondition = {
                orgId,
                ...(search && {
                    [Op.or]: searchConditionsArray
                }),
                ...(eventId && { eventId }),
                ...statusCondition
            };

            const { rows: events, count: total } = await db.InstOrgEvent.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                distinct: true,
                order: [['eventId', 'DESC']],
                offset,
                include: [
                    {
                        model: db.InstEventSchedule,
                        as: "eventSchedule",
                        attributes: ["eventDate", "startTime", "endTime"],
                        required: false,
                    },
                    {
                        model: db.InstEventTicket,
                        as: "tickets",
                        required: ticketType !== 'both' ? true : false,
                        include: [
                            {
                                model: db.InstEventCategory,
                                as: "category",
                                attributes: ["categoryId", "name"],
                                required: false,
                            }
                        ],
                        where: {
                            isPaid: ticketType == 'paid' ? true : false
                        }
                    }]
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            let eventsData = events;
            eventsData = eventsData.map((item) => {
                const eventJSON = {
                    ...item.toJSON(),
                    eventImage: item.eventImage ? basePath + item.eventImage : null,
                    agenda: item.agenda ? basePath + item.agenda : null,
                    privacyPolicyDoc: item.privacyPolicyDoc ? basePath + item.privacyPolicyDoc : null,
                };

                eventJSON.totalTicketQuantity = eventJSON.tickets.reduce((sum, ticket) => sum + (ticket.quantity || 0), 0);
                eventJSON.totalRemainingQuantity = eventJSON.tickets.reduce((sum, ticket) => sum + (ticket.remainingQuantity || 0), 0);
                eventJSON.isEventAllTicketSold = eventJSON.totalRemainingQuantity === 0;

                return eventJSON;
            });

            return {
                data: queryLimit ? {
                    eventList: eventsData,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    eventList: eventsData,
                    total
                }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async editEvent(req, res, next) {
        const { orgId } = req.loggedInUser;
        let { eventId, name, description, startDate, endDate, city, state, country, address, latitude, longitude, isPaid, maxParticipants, isCloseRegistration, isStripeAllowed, isRazorpayAllowed, isPaypalAllowed, eventSchedules, tickets, isDiscountInPercentage, isReusable, discountValue, organizeBy, expireDate, isOneDayEvent,
            eventUrl,
            organiserEmail,
            organiserPhone,
            organiserPhoneCountryCd,
            isAgendaRemoved,
            isPrivacyPolicyDocRemoved,
            zoomUrl,
            isVirtualEvent
        } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const eventData = await db.InstOrgEvent.findOne({ where: { eventId } });
            if (!eventData) {
                throw new CustomError(orgAdminAPIResponse.instEvent.INVALID_EVENT_ID, StatusCodes.BAD_REQUEST);
            }
            const finalMedia = await handleFileEdit(req, res, next, "eventImage", uploadDir.INST_EVENT_MEDIA_DIR, eventData.eventImage);
            let finalAgenda = isAgendaRemoved ? null : await handleFileEdit(req, res, next, "agenda", uploadDir.INST_EVENT_AGENDA_DIR, eventData.agenda);
            let finalAPrivacyPolicyDoc = isPrivacyPolicyDocRemoved ? null : await handleFileEdit(req, res, next, "privacyPolicyDoc", uploadDir.INST_EVENT_PRIVACY_POLICY_DIR, eventData.agenda);

            const updateValues = {
                name,
                description,
                startDate,
                endDate,
                isOneDayEvent,
                isDiscountInPercentage,
                isReusable,
                discountValue,
                organizeBy,
                expireDate,
                city,
                state,
                country,
                address,
                latitude,
                longitude,
                maxParticipants,
                isCloseRegistration,
                isStripeAllowed,
                isRazorpayAllowed,
                eventUrl,
                organiserEmail,
                organiserPhone,
                zoomUrl,
                isVirtualEvent,
                organiserPhoneCountryCd,
                isPaypalAllowed
            };
            if (finalMedia != eventData.eventImage) {
                updateValues.eventImage = uploadDir.INST_EVENT_MEDIA_DIR + "/" + finalMedia;
                updateValues.upload = finalMedia
            }

            if (!isAgendaRemoved && finalAgenda && finalAgenda !== eventData.agenda) {
                updateValues.agenda = uploadDir.INST_EVENT_AGENDA_DIR + "/" + finalAgenda;
            }

            if (!isPrivacyPolicyDocRemoved && finalAPrivacyPolicyDoc && finalAPrivacyPolicyDoc !== eventData.finalAPrivacyPolicyDoc) {
                updateValues.privacyPolicyDoc = uploadDir.INST_EVENT_PRIVACY_POLICY_DIR + "/" + finalAPrivacyPolicyDoc;
            }

            updateValues.agenda = isAgendaRemoved ? null : updateValues.agenda;
            updateValues.privacyPolicyDoc = isPrivacyPolicyDocRemoved ? null : updateValues.privacyPolicyDoc;
            await db.InstOrgEvent.update(updateValues, {
                where: {
                    eventId
                },
            });

            const updatedData = await db.InstOrgEvent.findOne({ where: { eventId } });

            if (eventSchedules) {
                eventSchedules = Array.isArray(eventSchedules) ? eventSchedules : [eventSchedules];
                eventSchedules = eventSchedules.map(schedule =>
                    typeof schedule === "string" ? JSON.parse(schedule) : schedule
                );
            }

            if (tickets) {
                tickets = Array.isArray(tickets) ? tickets : [tickets];
                tickets = tickets.map(ticket => (typeof ticket === "string" ? JSON.parse(ticket) : ticket));
            }

            const existingTickets = await db.InstEventTicket.findAll({ where: { eventId } });

            const ticketsToCreate = [];
            const ticketsToUpdate = [];
            const ticketIdsToKeep = new Set();

            for (const ticket of tickets) {
                ticket.eventId = eventId
                if (ticket.ticketId) {
                    ticketIdsToKeep.add(String(ticket.ticketId));
                    const category = await db.InstEventCategory.findOne({ where: { categoryId: ticket.categoryId, orgId: orgId } });
                    if (!category) continue;
                    ticket.categoryId = category.categoryId;
                    ticketsToUpdate.push(ticket);
                } else {
                    const category = await db.InstEventCategory.findOne({ where: { categoryId: ticket.categoryId, orgId: orgId } });
                    if (!category) continue;
                    ticket.categoryId = category.categoryId;
                    ticket.remainingQuantity = ticket.quantity;
                    ticketsToCreate.push(ticket);
                }
            }

            const ticketsToDelete = existingTickets
                .filter(ticket => !ticketIdsToKeep.has(String(ticket.ticketId)))
                .map(ticket => ticket.ticketId);

            if (ticketsToDelete.length > 0) {
                await db.InstEventTicket.destroy({ where: { ticketId: { [Op.in]: ticketsToDelete } } });
            }

            if (ticketsToCreate.length > 0) {
                await db.InstEventTicket.bulkCreate(ticketsToCreate);
            }

            for (const ticket of ticketsToUpdate) {
                const existingTicket = await db.InstEventTicket.findOne({ where: { ticketId: ticket.ticketId, eventId } });
                if (existingTicket) {
                    const quantityDiff = ticket.quantity - existingTicket.quantity;
                    const newRemainingQuantity = Math.max(0, existingTicket.remainingQuantity + quantityDiff);

                    const [affectedRows] = await db.InstEventTicket.update(
                        {
                            description: ticket.description,
                            price: ticket.price,
                            quantity: ticket.quantity,
                            isPaid: ticket.isPaid,
                            remainingQuantity: newRemainingQuantity,
                            categoryId: ticket.categoryId
                        },
                        { where: { ticketId: ticket.ticketId } }
                    );
                }
            }
            const existingSchedules = await db.InstEventSchedule.findAll({ where: { eventId } });
            const scheduleDatesToKeep = new Set(eventSchedules.map(schedule => schedule.eventDate));

            const eventStartDate = new Date(updatedData.startDate);
            const eventEndDate = new Date(updatedData.endDate);
            const validSchedules = eventSchedules.filter(schedule => {
                const { eventDate } = schedule;

                const scheduleDate = new Date(eventDate);
                if (isNaN(scheduleDate.getTime()) || scheduleDate < eventStartDate || scheduleDate > eventEndDate) {
                    return false;
                }

                scheduleDatesToKeep.add(eventDate);
                return true;
            });

            for (const schedule of validSchedules) {
                const { eventDate, startTime, endTime } = schedule;
                const existingSchedule = existingSchedules.find(s => s.eventDate === eventDate);

                if (existingSchedule) {
                    await db.InstEventSchedule.update(
                        { startTime, endTime },
                        { where: { eventId, eventDate } }
                    );
                } else {
                    await db.InstEventSchedule.create({ eventId, eventDate, startTime, endTime });
                }
            }


            const schedulesToDelete = existingSchedules
                .filter(schedule => !scheduleDatesToKeep.has(schedule.eventDate) ||
                    new Date(schedule.eventDate) < eventStartDate ||
                    new Date(schedule.eventDate) > eventEndDate)
                .map(schedule => schedule.eventScheduleId);

            if (schedulesToDelete.length > 0) {
                await db.InstEventSchedule.destroy({ where: { eventScheduleId: schedulesToDelete } });
            }

            let updatedEventData = await getEventData(req, res, db, eventId);
            return {
                data: { event: updatedEventData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async addEventCategory(req, res) {
        const { orgId } = req.loggedInUser;
        const { name } = req.body;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const eventCategoryData = await db.InstEventCategory.findOne({ where: { name: name, orgId: orgId }, });

            if (eventCategoryData) {
                throw new CustomError(orgAdminAPIResponse.instEventCategory.EVENT_CATEGORY_EXIST, StatusCodes.BAD_REQUEST);
            }
            const eventCategory = await db.InstEventCategory.create({
                name,
                orgId
            });
            return {
                data: { eventCategory }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getEventCategory(req, res) {
        const { orgId } = req.loggedInUser;
        const { page = 1, limit = 10, search = "", categoryId } = req.query;
        const offset = (page - 1) * parseInt(limit);
        const queryLimit = parseInt(limit);

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {

            const searchCondition = {
                ...(search && {
                    name: {
                        [Op.like]: `%${search}%`,
                    },
                }),
                ...(categoryId && {
                    categoryId
                }),
                orgId,
            };
            const { rows: eventCategory, count: total } = await db.InstEventCategory.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                order: [['categoryId', 'DESC']],
                offset
            });

            return {
                data: queryLimit ? {
                    eventCategoryList: eventCategory,
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: Number(page),
                } : {
                    eventCategoryList: eventCategory,
                    total
                }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async editEventCategory(req, res) {
        const { orgId } = req.loggedInUser;
        const { categoryId, name } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const eventCategoryName = await db.InstEventCategory.findOne({ where: { categoryId, orgId } });
            if (!eventCategoryName) {
                throw new CustomError(orgAdminAPIResponse.instEventCategory.INVALID_EVENT_CATEGORY_ID, StatusCodes.BAD_REQUEST);
            }

            const eventCategoryData = await db.InstEventCategory.findOne({ where: { name, categoryId: { [Op.ne]: categoryId }, orgId } });

            if (eventCategoryData) {
                throw new CustomError(orgAdminAPIResponse.instEventCategory.EVENT_CATEGORY_EXIST, StatusCodes.BAD_REQUEST);
            }
            await db.InstEventCategory.update({ name }, { where: { categoryId, orgId } });

            const updatedData = await db.InstEventCategory.findOne({ where: { categoryId, orgId } });
            return {
                data: { eventCategory: updatedData }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async getEventGuests(req, res, next) {
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const { page = 1, limit = 10, search = "", eventId, listType } = req.query;
            const { orgId } = req.loggedInUser;
            const offset = (page - 1) * parseInt(limit);
            const queryLimit = parseInt(limit);
            let searchCondition = {
                eventId,
                ...(listType === 'scanned' && { isGuestQrScanned: true }),
                ...(listType === 'notScanned' && { isGuestQrScanned: false })
            };

            const existingEvent = await db.InstOrgEvent.findOne({
                where: { eventId },
                attributes: ['eventId', 'startDate', 'endDate', 'name', 'description']
            });
            if (!existingEvent) {
                throw new CustomError(userApiResponses.user.INVALID_EVENT_ID, StatusCodes.BAD_REQUEST);
            }

            let searchConditionsArray = [];
            const organisationExist = await OrgDetail.findOne({ where: { orgId, isApproved: true } });
            if (!organisationExist) {
                throw new CustomError(userApiResponses.user.INVALID_ORG_ID, StatusCodes.BAD_REQUEST);
            }

            if (search) {
                searchConditionsArray = [
                    { firstName: { [Op.like]: `%${search}%` } },
                    { lastName: { [Op.like]: `%${search}%` } },
                    { userEmail: { [Op.like]: `%${search}%` } },
                ];
            }

            if (searchConditionsArray.length > 0) {
                searchCondition[Op.or] = searchConditionsArray;
            }

            const { rows: guests, count: totalGuests } = await db.InstEventGuestDetail.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                order: [["eventGuestId", "DESC"]],
                offset,
                include: [
                    {
                        model: organisationExist.orgType === 'college' ? db.InstCollegeUser : db.InstOrgUser,
                        as: organisationExist.orgType === 'college' ? 'addedByCollegeUser' : 'addedByOrgUser',
                        attributes: organisationExist.orgType === 'college'
                            ? ['userSeqId', 'profileUrl', 'orgId', 'passoutYear', 'userType']
                            : ['userSeqId', 'profileUrl', 'orgId'],
                        include: [
                            // {
                            //     model: AppUser,
                            //     as: 'appUser',
                            //     attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                            //     required: false
                            // },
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
                    },
                    {
                        model: db.InstEventTicket,
                        as: 'ticket',
                        include: [{
                            model: db.InstEventCategory,
                            as: 'category'
                        }]
                    }]
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

            const eventData = {
                eventId,
                totalGuests,
                guests: await Promise.all(
                    guests.map(async (guest) => {
                        const isCollege = req.loggedInUser.orgType === 'college';
                        const personId = guest.addedByCollegeUser?.personId || guest.addedByOrgUser?.personId;

                        let appUserData = null;
                        if (personId) {
                            appUserData = await AppUser.findOne({
                                where: { personId },
                                attributes: ['personId', 'firstName', 'lastName', 'city', 'state', 'country', 'linkedinProfileUrl'],
                            });
                        }

                        if (isCollege && guest.addedByCollegeUser?.profileUrl) {
                            guest.addedByCollegeUser.profileUrl = `${basePath}${guest.addedByCollegeUser.profileUrl}`;
                            guest.addedByCollegeUser.appUser = appUserData;
                        }

                        if (!isCollege && guest.addedByOrgUser?.profileUrl) {
                            guest.addedByOrgUser.profileUrl = `${basePath}${guest.addedByOrgUser.profileUrl}`;
                            guest.addedByOrgUser.appUser = appUserData;
                        }

                        const { qrCode, qrCodeImage, ticket, isAddedByAdmin, ...guestData } = guest.toJSON();

                        return {
                            ...guestData,
                            isAddedByAdmin,
                            qrCode,
                            ticket,
                            qrCodeImage: qrCodeImage ? `${basePath}${qrCodeImage}` : null,
                            adminData: isAddedByAdmin
                                ? {
                                    firstName: organisationExist.adminFirstName,
                                    lastName: organisationExist.adminLastName,
                                    orgId: organisationExist.orgId,
                                    orgName: organisationExist.orgName,
                                    logo: organisationExist.logo ? `${basePath}/${organisationExist.logo}` : null,
                                }
                                : {},
                            addedByCollegeUser: !isAddedByAdmin && guest.addedByCollegeUser
                                ? {
                                    ...guest.addedByCollegeUser.toJSON(),
                                    profileUrl: guest.addedByCollegeUser.profileUrl || null,
                                    appUser: guest.addedByCollegeUser.appUser || null,
                                }
                                : null,
                            addedByOrgUser: !isAddedByAdmin && guest.addedByOrgUser
                                ? {
                                    ...guest.addedByOrgUser.toJSON(),
                                    profileUrl: guest.addedByOrgUser.profileUrl || null,
                                    appUser: guest.addedByOrgUser.appUser || null,
                                }
                                : null,
                        };
                    })
                ),
            };

            return {
                data: queryLimit ? {
                    eventData: existingEvent,
                    eventCategoryList: eventData.guests,
                    total: eventData.totalGuests,
                    totalPages: Math.ceil(eventData.totalGuests / limit),
                    currentPage: Number(page),
                } : {
                    eventData: existingEvent,
                    eventCategoryList: eventData.guests,
                    total
                }
            }
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }
    },

    async deleteEventCategory(req, res) {
        const { orgId } = req.loggedInUser;
        const { categoryId } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const eventCategoryData = await db.InstEventCategory.findOne({ where: { categoryId, orgId } });
            if (!eventCategoryData) {
                throw new CustomError(orgAdminAPIResponse.instEventCategory.INVALID_EVENT_CATEGORY_ID, StatusCodes.BAD_REQUEST);
            }

            const eventCategoryInUse = await db.InstEventTicket.count({ where: { categoryId } });
            if (eventCategoryInUse > 0) {
                throw new CustomError(orgAdminAPIResponse.instEventCategory.EVENT_CATEGORY_IN_USED, StatusCodes.BAD_REQUEST);
            }

            await db.InstEventCategory.destroy({ where: { categoryId } });
            return {
                data: {}
            };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    },

    async generatePromoCode(req, res) {
        let promoCode;
        let isUnique = false;
        const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            while (!isUnique) {
                promoCode = "";
                for (let i = 0; i < 10; i++) {
                    promoCode += characters.charAt(Math.floor(Math.random() * characters.length));
                }

                const existingCode = await db.InstOrgEvent.findOne({
                    where: { promoCode }
                });

                if (!existingCode) {
                    isUnique = true;
                }
            }
            return {
                data: { promoCode }
            };
        } catch (error) {
            throw new CustomError(error.message || error, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);
        } finally {
            // await sequelize.close();
        }

    }
}

module.exports = instEventServices;

const handleFileEdit = async (req, res, next, fieldname, folderName, existingFile) => {
    const file = req.files?.find(file => file.fieldname === fieldname);
    if (file) {
        const fileName = await upload_file(req, res, next, fieldname, folderName);
        if (!fileName) throw new Error(`Please upload a valid ${fieldname}`);

        // Delete the old file
        if (existingFile) await delete_file(existingFile);

        return fileName;
    }
    return existingFile;
};