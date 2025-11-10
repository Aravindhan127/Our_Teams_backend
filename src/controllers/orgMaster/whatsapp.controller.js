import mysql from "mysql2/promise";
import * as userService from "../../services/orgMaster/whatsapp.service";
import { getGroqReply } from "./ChatBot";
import axios from "axios";
import fs from "fs";
import path from "path";


const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    charset: "utf8mb4",
});

import multer from "multer";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/whatsapp/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});

export const upload = multer({ storage });


const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}


export const createUser = async (req, res) => {
    try {
        const { Name, PhoneNumber } = req.body;
        const user = await userService.createUser(Name, PhoneNumber);
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { Name, PhoneNumber } = req.body;
        await userService.updateUser(id, Name, PhoneNumber);
        res.json({ message: "User updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await userService.deleteUser(id);
        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getUserMessages = async (req, res) => {
    try {
        const { id } = req.params;
        const messages = await userService.getUserMessages(id);
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


export const fetchAllMessages = async (req, res) => {
    try {
        const messages = await userService.getAllUserMessages();
        res.status(200).json({
            success: true,
            message: "All user messages fetched successfully",
            data: messages,
        });
    } catch (error) {
        console.error("Error fetching all messages:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch all user messages",
            error: error.message,
        });
    }
};



export const getAllUsersController = async (req, res) => {
    try {
        const users = await userService.getAllUsers();
        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: "Failed to fetch users" });
    }
};

export const sendMessage = async (req, res) => {
  try {
    const { UserID, MessageText, languageCode, type } = req.body;
    const file = req.file;

    if (!UserID) {
      return res.status(400).json({ error: "UserID is required" });
    }

    // If media exists
    if (file) {
      const mediaPath = `/uploads/whatsapp/${file.filename}`;

      const result = await userService.sendMessage(
        UserID,
        mediaPath,
        languageCode || "en_US",
        "media"
      );

      return res.json({
        success: true,
        type: "media",
        file: mediaPath,
        data: result,
      });
    }

    // Text message
    if (!MessageText) {
      return res.status(400).json({ error: "Message text is required for text messages" });
    }

    const result = await userService.sendMessage(
      UserID,
      MessageText,
      languageCode || "en_US",
      "text"
    );

    res.json({ success: true, type: "text", data: result });
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ error: err.message });
  }
};


export const receiveWebhook = async (req, res) => {
    try {
        const entry = req.body.entry[0];
        const changes = entry.changes[0];
        const messages = changes.value.messages;

        if (messages) {
            for (const msg of messages) {
                const phone = msg.from;
                const text = msg.text?.body || "";

                const [userRows] = await userService.pool.query("SELECT UserID FROM Users WHERE PhoneNumber = ?", [phone]);
                if (userRows.length) {
                    await userService.createMessage(userRows[0].UserID, text, "IN");
                }
            }
        }
        res.sendStatus(200);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }


};


exports.verifyWebhook = (req, res) => {
    const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
    console.log("Verifying webhook with token:", VERIFY_TOKEN);

    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    console.log("Received verification request:", { mode, token, challenge });
    if (mode && token) {
        if (mode === "subscribe" && token === VERIFY_TOKEN) {
            console.log("✅ Webhook verified successfully!");
            res.status(200).send(challenge);
        } else {
            console.error("❌ Verification failed. Invalid token.");
            res.sendStatus(403);
        }
    } else {
        res.sendStatus(400);
    }
};


export const receiveMessage = async (req, res) => {
    try {
        const body = req.body;
        const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
        if (!message) return res.sendStatus(200);

        const from = message.from;
        let text = null;
        let status = "received";
        let mediaFilePath = null;

        // Text Message
        if (message.type === "text") {
            text = message.text?.body;
        }

        // Button click
        else if (message.type === "interactive") {
            text = message.interactive?.button_reply?.title;
        }

        // Status update
        else if (message.type === "status") {
            status = message.status || "unknown";
        }

        // Media (image/video/audio/document)
        else if (["image", "video", "audio", "document"].includes(message.type)) {

            let mediaId = message[message.type]?.id;
            if (!mediaId) throw new Error("Media ID missing");

            let fileExt = {
                image: ".jpg",
                video: ".mp4",
                audio: ".ogg",
                document: "_" + (message?.document?.filename || "file")
            }[message.type];

            // Get media URL from WA API
            const mediaInfo = await axios.get(
                `https://graph.facebook.com/v18.0/${mediaId}`,
                { headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` } }
            );

            const mediaUrl = mediaInfo.data.url;

            // Download media
            const fileData = await axios.get(mediaUrl, {
                responseType: "arraybuffer",
                headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }
            });

            // Save local file
            const fileName = `${mediaId}${fileExt}`;
            const savePath = path.join(uploadDir, fileName);
            fs.writeFileSync(savePath, fileData.data);

            mediaFilePath = `/uploads/${fileName}`;
            text = `[${message.type.toUpperCase()}]`;

            console.log(`✅ Saved media: ${mediaFilePath}`);
        }

        if (!from || !text) return res.sendStatus(200);

        // Get User
        const [u] = await pool.query("SELECT UserID FROM Users WHERE PhoneNumber = ?", [from]);
        if (!u.length) throw new Error("User not found");
        const userID = u[0].UserID;

        if (["image", "video", "audio", "document"].includes(message.type)) {// Save to DB: text + media path if exists
        await userService.createMessage(userID,  mediaFilePath, "IN", status,);
        }else{
            await userService.createMessage(userID,  text, "IN", status,);
        }

        // Emit to frontend
        if (global.io) {
            global.io.emit("whatsapp_message", { from, text, status, userID, mediaFilePath });
        }



            const socketStatus = require('../../../socketStatus');
            console.log("Connected Socket ID:", socketStatus.connectedSocketId);

            const lowerText = text.toLowerCase();
            if (['promote'].includes(lowerText)) {
                await userService.sendMessage(userID, text, "en_US");
            }

            if (socketStatus.connectedSocketId !== true && text !== "No text") {
                // 🔹 Auto reply for specific phrases
                const lowerText = text.toLowerCase();
                if (["hello", "hello_world", "🔥 yes, show deals", "❌ no, maybe later"].includes(lowerText)) {
                    await userService.sendMessage(userID, text, "en_US");
                }

                // 🔹 LLM reply flow (Groq / fallback)
                else if (status === "received") {

                    try {
                        let LLM = "groq/compound-mini";
                        const aiReply = await getGroqReply(text, LLM, from); // use phone number as sessionId
                        console.log(aiReply, 'console.log')
                        await userService.sendMessage(userID, aiReply, "en_US");

                    } catch (llmErr) {
                        console.error("⚠️ LLM reply error:", llmErr.message);
                        await userService.sendMessage(
                            userID,
                            "🙏 Sorry, I can only help with Chennai Mobile–related queries.",
                            "en_US"
                        );
                    }
                }
            }
        
       
        res.sendStatus(200);
    } catch (err) {
        console.error("❌ receiveMessage Error:", err);
        res.status(500).json({ error: err.message });
    }
};


