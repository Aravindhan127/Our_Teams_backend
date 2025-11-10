import mysql from "mysql2/promise";
import axios from "axios";
import dotenv from "dotenv";
import { body } from "express-validator";
import e from "express";
import { connectedSocketId } from "../../../socketStatus";
dotenv.config();


const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    charset: "utf8mb4",
});

export const createUser = async (name, phoneNumber) => {
    const [rows] = await pool.query("CALL sp_CreateUser(?, ?)", [name, phoneNumber]);
    return rows[0][0];
};

export const updateUser = async (userID, name, phoneNumber) => {
    await pool.query("CALL sp_UpdateUser(?, ?, ?)", [userID, name, phoneNumber]);
};

export const deleteUser = async (userID) => {
    await pool.query("CALL sp_DeleteUser(?)", [userID]);
};

export const getUserMessages = async (userID) => {
    const [rows] = await pool.query("CALL sp_GetUserMessages(?)", [userID]);
    return rows[0];
};

export const getAllUserMessages = async () => {
    console.log("Fetching all user messages from database...");
    const [rows] = await pool.query("CALL sp_GetAllUserMessages()");
    return rows[0];
};

export const getAllUsers = async () => {
    const [rows] = await pool.query("SELECT * FROM Users ORDER BY UserID DESC");
    return rows;
};





const WHATSAPP_API = `https://graph.facebook.com/v22.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;

export const createMessage = async (userID, messageText, direction) => {
    const [rows] = await pool.query("CALL sp_CreateMessage(?, ?, ?)", [userID, messageText, direction]);
    return rows[0][0];
};

export const updateMessageStatus = async (messageID, status, whatsappMessageID) => {
    await pool.query("CALL sp_UpdateMessageStatus(?, ?, ?)", [messageID, status, whatsappMessageID]);
};

export const sendMessage = async (userID, templateName = "hello_world", languageCode = "en_US", type = "text") => {
    console.log("Sending template message to userID:", userID, templateName, languageCode);

    // Get user's phone number
    const [userRows] = await pool.query("SELECT PhoneNumber FROM Users WHERE UserID = ?", [userID]);
    if (!userRows.length) throw new Error("User not found");

    const phoneNumber = userRows[0].PhoneNumber;
    console.log("User's phone number:", phoneNumber, connectedSocketId);

    // Save OUT message in DB (optional: you can store template name)
    const message = await createMessage(userID, `${templateName}`, "OUT");

    console.log("Created message record with ID:", templateName);
    // Send template message via WhatsApp API
    let payload;



    if (templateName === "hello_world") {
        // Sending template message
        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "template",
            template: {
                name: templateName,
                language: { code: languageCode },
            },
        };
        console.log("Payload for template message:", payload);
    } else if (
        templateName.toLowerCase() === "chennai_mobile_welcome" ||
        templateName.toLowerCase() === "hello"
    ) {
        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "interactive",
            interactive: {
                type: "button",
                body: {
                    text:
                        "Hello Aravindhan 👋,\n" +
                        "Welcome to *Chennai Mobile* — your trusted destination for the latest smartphones and accessories in Chennai!\n\n" +
                        "We’re excited to have you with us. 🎉\n\n" +
                        "Would you like to explore today’s top deals and new arrivals?",
                },
                action: {
                    buttons: [
                        {
                            type: "reply",
                            reply: {
                                id: "yes_deals",
                                title: "🔥 Yes, show deals",
                            },
                        },
                        {
                            type: "reply",
                            reply: {
                                id: "no_thanks",
                                title: "❌ No, maybe later",
                            },
                        },
                    ],
                },
            },
        };
    } else if (
        templateName.toLowerCase() === "🔥 yes, show deals"
    ) {
        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "interactive",
            interactive: {
                type: "button",
                body: {
                    text: "🔥 Great choice! Here are today’s top deals just for you:\n\n🛍️ *iPhone 15 (128GB)* — ₹74,999\n⚡ *Samsung Galaxy S23* — ₹69,999\n🎧 *Realme Buds Air 5* — ₹1,299\n💻 *MacBook Air M2* — ₹1,04,999\n\nWould you like to see more deals or place an order?"
                },
                action: {
                    buttons: [
                        {
                            type: "reply",
                            reply: {
                                id: "more_deals",
                                title: "🛒 Show More Deals"
                            }
                        },
                        {
                            type: "reply",
                            reply: {
                                id: "place_order",
                                title: "✅ Place an Order"
                            }
                        }
                    ]
                }
            }
        };
    } else if (
        templateName.toLowerCase() === "❌ no, maybe later"
    ) {
        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "text",
            text: {
                body: "No problem 😊 — you can check our offers anytime by typing *Show Deals*."
            }
        };

    } else if (templateName.toLowerCase() === "promote") {
        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "image",
            image: {
                link: "https://i.imgur.com/0Z4FCoW.jpeg",
                caption:
                    "🔥 *Chennai Mobile Mega Festival Sale!* 🔥\n\n" +
                    "Limited-time offers on top mobiles:\n" +
                    "📱 iPhone 15 — Flat ₹8,000 OFF\n" +
                    "📱 Samsung S24 — Free Galaxy Buds\n" +
                    "📱 Vivo & Oppo — Exchange bonus up to ₹5,000\n\n" +
                    "Visit our store or reply to chat for more deals!\n\n" +
                    "Chennai Mobile – Best Price Guaranteed"
            }
        }


    } else if (type.toLowerCase() === "text") {
        // Sending custom text message
        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "text",
            text: {
                body: templateName,
            },
        }
    } else if (type.toLowerCase() !== "text" && req.file) {
        const fileUrl = `${process.env.BASE_URL}/uploads/${req.file.filename}`;

        payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: type,
            image: { link: fileUrl } // or video/audio based on type
        };
    }


    console.log("WhatsApp API payload:", payload);

    const response = await axios.post(WHATSAPP_API, payload, {
        headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    });
    console.log("WhatsApp API response:", response.data);

    const whatsappMessageID = response.data.messages[0].id;

    // Update message status
    await updateMessageStatus(message.MessageID, "sent", whatsappMessageID);

    return { messageID: message.MessageID, whatsappMessageID };
};

