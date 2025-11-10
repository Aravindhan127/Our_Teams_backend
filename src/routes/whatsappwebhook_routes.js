// src/routes/whatsappwebhook_routes.js
const express = require("express");
const router = express.Router();
const whatsappController = require("../controllers/orgMaster/whatsapp.controller");

router.get("/", whatsappController.verifyWebhook);
router.post("/", whatsappController.receiveMessage);

module.exports = router;