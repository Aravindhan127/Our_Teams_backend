const { Op, where } = require('sequelize');
const { uploadDir } = require('../../constant');
const CustomError = require('../../utils/customError');
const { userApiResponses } = require('../../constant/userApiResponses');

const instUserEventServices = {
    async getEvents(req, res) {
        const { orgId, personId, orgType } = req.loggedInUser;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId, orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId, orgId } });

            const { page = 1, limit = 10, search = "", eventId, status } = req.query;
            const offset = (page - 1) * parseInt(limit);
            const queryLimit = parseInt(limit);
            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

            let searchCondition = { orgId };
            let searchConditionsArray = [];

            if (search) {
                searchConditionsArray = [
                    { name: { [Op.like]: `%${search}%` } },
                    { description: { [Op.like]: `%${search}%` } },
                ];
            }

            let statusCondition = {};
            switch (status) {
                case 'upcoming': {
                    const eventGuestDetails = await db.InstEventGuestDetail.findAll({
                        where: { personId: getInstOrgUserData.userSeqId },
                        attributes: ['eventId'],
                        group: ['eventId']
                    });

                    const eventIds = eventGuestDetails.map(event => event.eventId);
                    statusCondition = {
                        [Op.and]: [
                            {
                                [Op.or]: [
                                    { startDate: { [Op.gte]: new Date() } },
                                    {
                                        startDate: { [Op.lte]: new Date() },
                                        endDate: { [Op.gte]: new Date() }
                                    }
                                ]
                            },
                            { eventId: { [Op.notIn]: eventIds } }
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

            searchCondition = {
                orgId,
                ...statusCondition
            };

            if (searchConditionsArray.length > 0) {
                searchCondition[Op.and] = [
                    ...(searchCondition[Op.and] || []),
                    { [Op.or]: searchConditionsArray }
                ];
            }

            if (eventId) {
                searchCondition.eventId = eventId;
            }

            const { rows: events, count: total } = await db.InstOrgEvent.findAndCountAll({
                where: searchCondition,
                limit: queryLimit,
                distinct: true,
                order: [['startDate', 'ASC']],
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
                        attributes: ["ticketId", "description", "quantity", "price", "categoryId", 'remainingQuantity'],
                        as: "tickets",
                        required: false,
                    }
                ]
            });

            const eventsData = await Promise.all(events.map(async (event) => {
                const eventJSON = event.toJSON();
                if (['upcoming', 'current', 'all'].includes(status)) {
                    eventJSON.totalTicketQuantity = eventJSON.tickets.reduce((sum, ticket) => sum + (ticket.quantity || 0), 0);
                    eventJSON.totalRemainingQuantity = eventJSON.tickets.reduce((sum, ticket) => sum + (ticket.remainingQuantity || 0), 0);
                }

                eventJSON.isEventAllTicketSold = eventJSON.totalRemainingQuantity === 0;
                const lastFourAttendees = await db.InstEventGuestDetail.findAll({
                    where: {
                        eventId: event.eventId,
                        personId: { [Op.ne]: null }
                    },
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
                            userSeqId: user.userSeqId,
                            profileUrl: user.profileUrl ? `${basePath}${user.profileUrl}` : null,
                            firstName: user.firstName,
                            lastName: user.lastName,
                        }
                        : null;
                }).filter(Boolean).reduce((unique, attendee) => {
                    if (!unique.some(u => u.userSeqId === attendee.userSeqId)) {
                        unique.push(attendee);
                    }
                    return unique;
                }, []);

                eventJSON.eventImage = eventJSON.eventImage ? `${basePath}${eventJSON.eventImage}` : null;
                eventJSON.agenda = eventJSON.agenda ? basePath + eventJSON.agenda : null;
                eventJSON.privacyPolicyDoc = eventJSON.privacyPolicyDoc ? basePath + eventJSON.privacyPolicyDoc : null;
                eventJSON.totalAttendeesCount = await db.InstEventGuestDetail.count({ where: { eventId: eventJSON.eventId } });

                return eventJSON;
            }));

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
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getEventById(req, res, next, isAdmin = false) {
        const { personId, orgAdminId, orgType, orgId } = req.loggedInUser;
        const { eventId } = req.query;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            let getInstOrgUserData = null;
            if (!isAdmin) {
                getInstOrgUserData = await db.InstOrgUser.findOne({ where: { personId: personId } }) ||
                    await db.InstCollegeUser.findOne({ where: { personId: personId } });
            }

            let totalAttendeesCount = await db.InstEventGuestDetail.count({ where: { eventId } });
            const [eventGuests, event] = await Promise.all([
                db.InstEventGuestDetail.findAll({
                    where: { eventId, addedBy: isAdmin ? orgAdminId : getInstOrgUserData.userSeqId, isAddedByAdmin: isAdmin },
                }),
                db.InstOrgEvent.findOne({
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
                        }
                    ]
                })
            ]);

            if (!event) {
                throw new CustomError(userApiResponses.instEvent.INVALID_EVENT_ID);
            }

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

            let eventData = event.toJSON();
            eventData.eventImage = eventData.eventImage ? basePath + eventData.eventImage : null;
            eventData.privacyPolicyDoc = eventData.privacyPolicyDoc ? basePath + eventData.privacyPolicyDoc : null;
            eventData.agenda = eventData.agenda ? basePath + eventData.agenda : null;

            const bookedTicketIds = new Set(eventGuests.map(guest => guest.ticketId));

            if (eventData.ticket) {
                eventData.ticket.forEach(ticket => {
                    ticket.isAlreadyBooked = bookedTicketIds.has(ticket.ticketId);
                });
            }

            eventData.eventGuests = eventGuests.map(guest => ({
                ...guest.toJSON(),
                qrCodeImage: guest.qrCodeImage ? basePath + guest.qrCodeImage : null
            }));

            let lastFourAttendees = await db.InstEventGuestDetail.findAll({
                where: { eventId, personId: { [Op.ne]: null } },
                include: [{
                    model: orgType == "college" ? db.InstCollegeUser : db.InstOrgUser,
                    as: orgType == "college" ? "addedByCollegeUser" : "addedByOrgUser",
                    attributes: ["userSeqId", "profileUrl", "orgId", "firstName", "lastName"]
                }],
                order: [['eventGuestId', 'DESC']],
                limit: 4
            });

            // eventData.colgStudentCount = orgType == "college" ? await db.InstCollegeUser.count({ where: { orgId, userType: 'student', status: 'accepted' } }) : 0;
            // eventData.colgFacultyCount = orgType == "college" ? await db.InstCollegeUser.count({ where: { orgId, userType: 'faculty', status: 'accepted' } }) : 0;
            // eventData.colgAlumCount = orgType == "college" ? await db.InstCollegeUser.count({ where: { orgId, userType: 'alum', status: 'accepted' } }) : 0;
            // eventData.orgUserCount = orgType !== "college" ? await db.InstOrgUser.count({ where: { orgId, status: 'accepted' } }) : 0;

            if (orgType === "college") {
                const countByUserType = async (userType) => {
                    return await db.InstEventGuestDetail.count({
                        where: {
                            eventId,
                            personId: { [Op.ne]: null }
                        },
                        include: [{
                            model: db.InstCollegeUser,
                            as: 'addedByCollegeUser',
                            where: { userType }
                        }]
                    });
                };

                eventData.orgUserCount = 0;
                eventData.colgStudentCount = await countByUserType('student');
                eventData.colgFacultyCount = await countByUserType('faculty');
                eventData.colgAlumCount = await countByUserType('alum');
            } else {
                eventData.colgStudentCount = 0;
                eventData.colgFacultyCount = 0;
                eventData.colgAlumCount = 0;
                eventData.orgUserCount = await db.InstEventGuestDetail.count({
                    where: {
                        eventId,
                        personId: { [Op.ne]: null }
                    },
                    include: [{
                        model: db.InstOrgUser,
                        as: 'addedByOrgUser'
                    }]
                });
            }

            eventData.lastFourAttendees = lastFourAttendees.map(guest => {
                const user = guest?.addedByCollegeUser || guest?.addedByOrgUser;
                return user
                    ? {
                        userSeqId: user.userSeqId,
                        profileUrl: user.profileUrl ? `${basePath}${user.profileUrl}` : null,
                        firstName: user.firstName,
                        lastName: user.lastName,
                    }
                    : null;
            }).filter(Boolean).reduce((unique, attendee) => {
                if (!unique.some(u => u.userSeqId === attendee.userSeqId)) {
                    unique.push(attendee);
                }
                return unique;
            }, []);

            eventData.totalAttendeesCount = totalAttendeesCount;
            return { data: { event: eventData } };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

}

module.exports = instUserEventServices;
