import { AppUser } from "../../models";
const CustomError = require('../../utils/customError');
const { userApiResponses } = require("../../constant/userApiResponses");
const { uploadDir } = require('../../constant');
const { Op, where } = require('sequelize');

const chatServices = {
    async sendMessage(req, res, next) {
        const { personId, orgId } = req.loggedInUser;
        const {
            receiverId,
            message,
            msgType,
        } = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            const getInstOrgSenderData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            const getInstOrgReceiverData = await db.InstOrgUser.findOne({
                where: { personId: receiverId, orgId: orgId },
            }) || await db.InstCollegeUser.findOne({
                where: { personId: receiverId, orgId: orgId },
            });

            if (!getInstOrgReceiverData) {
                throw new CustomError(userApiResponses.chatModule.INVALID_RECEIVER_ID, StatusCodes.BAD_REQUEST);
            }

            getInstOrgReceiverData.appUser = await AppUser.findOne({
                where: { personId: getInstOrgReceiverData.personId },
                attributes: ['personId', 'firstName', 'lastName']
            });

            let receiverData = await AppUser.findOne({ where: { personId: receiverId } });
            if (!receiverData)
                throw new CustomError(userApiResponses.chatModule.INVALID_RECEIVER_ID, StatusCodes.BAD_REQUEST);

            let mediaUrl = null;
            if (msgType !== 'text') {
                let mediaFileName = await upload_file(req, res, next, "media", uploadDir.CHAT_MODULE_MEDIA + '/' + orgId);
                const finalPrifleName = mediaFileName ? uploadDir.CHAT_MODULE_MEDIA + '/' + orgId + "/" + mediaFileName : null;
                mediaUrl = finalPrifleName;
            }

            let sendMessage = await db.InstChat.create({
                orgId,
                receiverId: getInstOrgReceiverData.userSeqId,
                senderId: getInstOrgSenderData.userSeqId,
                message: message,
                msgType: msgType,
                mediaUrl: mediaUrl,
                isReadByReceiver: getInstOrgReceiverData.appUser.isUserOnline,
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
            sendMessage.mediaUrl = sendMessage.mediaUrl ? basePath + sendMessage.mediaUrl : null;
            if (getInstOrgReceiverData.appUser.isUserOnline) {
                const channelName = `user_${getInstOrgReceiverData.personId}_${orgId}`;
                let sendData = {
                    action: 'semdMessage',
                    message: 'Send message successfully',
                    data: {
                        sendMessage
                    }
                };
                io.to(channelName).emit('message', sendData);
            }

            if (getInstOrgReceiverData.isMsgNotificationAllowed) {

                await db.InstUserNotification.create({
                    orgId: orgId,
                    notificationType: 'recievedMessage',
                    notificationIdentifier: sendMessage.msgId,
                    personId: getInstOrgReceiverData.userSeqId,
                    senderId: getInstOrgSenderData.userSeqId
                });

                await sendPushNotifications(getInstOrgReceiverData.userSeqId,
                    getInstOrgSenderData.firstName + ' ' + getInstOrgSenderData.lastName,
                    sendMessage.message,
                    { msgId: sendMessage.msgId, personId: getInstOrgReceiverData.personId },
                    req.db
                );

            }

            return { sendMessage };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    },

    async getMessages(req, res) {
        const { personId, orgId } = req.loggedInUser;
        let { receiverId, page, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);
        const offset = (page - 1) * limit;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {
            const getInstOrgSenderData = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            const getInstOrgReceiverData = await db.InstOrgUser.findOne({
                where: { personId: receiverId, orgId: orgId },
            }) || await db.InstCollegeUser.findOne({
                where: { personId: receiverId, orgId: orgId },
            });

            if (!getInstOrgReceiverData) {
                throw new CustomError(userApiResponses.chatModule.INVALID_RECEIVER_ID, StatusCodes.BAD_REQUEST);
            }

            const { rows: chatResults, count: total } = await db.InstChat.findAndCountAll({
                where: {
                    [Op.or]: [
                        {
                            senderId: getInstOrgReceiverData.userSeqId,
                            receiverId: getInstOrgSenderData.userSeqId,
                        },
                        {
                            senderId: getInstOrgSenderData.userSeqId,
                            receiverId: getInstOrgReceiverData.userSeqId,
                        },
                    ],
                },
                offset,
                limit: parseInt(limit),
                order: [['msgId', 'DESC']],
            });

            const basePath = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;

            let chatResultsData = [];
            for (const item of chatResults) {
                const itemData = item.toJSON();

                let opponentUserId = item.receiverId == getInstOrgSenderData.userSeqId ? item.senderId : item.receiverId;
                let opponentUserData =
                    await db.InstOrgUser.findOne({
                        where: { userSeqId: opponentUserId, orgId: orgId },
                    })
                    || await db.InstCollegeUser.findOne({
                        where: { userSeqId: opponentUserId, orgId: orgId },
                    });

                opponentUserData = opponentUserData.get({ plain: true });
                opponentUserData.appUser = await AppUser.findOne({
                    where: { personId: opponentUserData.personId },
                    attributes: ['personId', 'firstName', 'lastName']
                });
                opponentUserData.profileUrl = opponentUserData.profileUrl ? basePath + opponentUserData.profileUrl : null;
                chatResultsData.push({
                    ...itemData,
                    mediaUrl: itemData.mediaUrl ? basePath + itemData.mediaUrl : null,
                    opponentUser: opponentUserData
                });
            }

            let pagination = {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            };

            return {
                chatList: chatResultsData,
                pagination: pagination
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    }

}

module.exports = chatServices;