const express = require("express");
const fs = require("fs");
const multer = require("multer");
const path = require("path");

const router = express.Router();
const userController = require("../controllers/orgMaster/whatsapp.controller");

// ✅ Ensure upload folder exists
const uploadDir = path.join(__dirname, "../../uploads/whatsapp/");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ✅ Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) =>
        cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// ✅ ROUTES
router.post("/", userController.createUser);
router.get("/all", userController.fetchAllMessages);
router.get("/users", userController.getAllUsersController);
router.put("/:id", userController.updateUser);
router.delete("/:id", userController.deleteUser);
router.get("/:id/messages", userController.getUserMessages);

// ✅ Send message (handles both text & media)
router.post("/send", upload.single("media"), (req, res) => {
    console.log("Incoming file:", req.file);
    console.log("Body data:", req.body);
    userController.sendMessage(req, res);
});

// ✅ WhatsApp webhook endpoint
router.post("/webhook", userController.receiveWebhook);

// ✅ Export router
module.exports = router;
