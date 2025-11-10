
require("dotenv").config();
const express = require("express");

const cors = require("cors");
const bodyParser = require('body-parser');
require("./src/config/database");

const multer = require('multer');
const upload = multer();
const path = require("path");

import { StatusCodes } from "http-status-codes";
import {
    generateResponse,
    upload_file,
    delete_file,
    sendMail,
    getMailTemplate
} from "./src/helpers"
import { sendPushNotifications } from "./src/helpers/send-notification";

import publicApiRoutesV1 from './src/routes/public_api_v1';
import apiRoutesV1 from './src/routes/api_v1';
import documentRoutesV1 from './src/routes/documents';
import orgAdminRoutesV1 from './src/routes/org_master_routes';
import adminRoutesV1 from './src/routes/admin_routes';

import apiMiddleware from './src/middleware/apiAuth';
import adminMiddleware from './src/middleware/adminAuth';
import orgMasterAuth from './src/middleware/orgMasterAuth';
import errorHandler from './src/middleware/errorHandler';
const whatsappRoutes = require("./src/routes/whatsapp.routes");

global.StatusCodes = StatusCodes
global.generateResponse = generateResponse
global.upload_file = upload_file
global.delete_file = delete_file
global.sendMail = sendMail
global.getMailTemplate = getMailTemplate;
global.sendPushNotifications = sendPushNotifications

const app = express();

const corsOptions = {
    origin: '*',
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(upload.any());

app.use("/api/users", whatsappRoutes);
app.use("/api/messages", whatsappRoutes);

// Middleware to parse JSON bodies
app.use('/api/v1/user', apiMiddleware, apiRoutesV1);
app.use('/api/v1/admin', adminMiddleware, adminRoutesV1);
app.use('/api/v1/org', orgMasterAuth, orgAdminRoutesV1);
app.use('/public/api/v1', publicApiRoutesV1);
app.use('/', documentRoutesV1);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(errorHandler);

app.set('view engine', 'ejs'); // Using EJS as the template engine
app.set('views', './views');  // Default directory for templates

module.exports = app;
