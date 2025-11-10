import express from "express";
import fs from "fs";
import multer from "multer";


const router = express.Router();

const uploadDir = "uploads/whatsapp/";
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });
const mediaUpload = upload.single("media");