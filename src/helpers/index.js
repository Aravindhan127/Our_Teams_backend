import { getReasonPhrase } from "http-status-codes";
const { uuid } = require("unique-string-generator");
const nodemailer = require("nodemailer");
const fs = require("fs");
const { v4: uuidv4 } = require('uuid');
const { uploadDir } = require('../constant');
const path = require('path');
const ejs = require('ejs');
const { Sequelize } = require("sequelize");
// import loadModels from '../models/org/index';
const credentailemailQueue = require('./sendMailQueue');

export const generateResponse = (
    req,
    res,
    status_code,
    status,
    message = "",
    data
) => {
    message = message === "" ? getReasonPhrase(status_code) : message;

    const response = {
        status,
        message,
        ...data,
    };

    return res.status(status_code).json(response);
};

export const upload_file = async function (
    req,
    res,
    next,
    file_name = "",
    directory_name = "",
    allowedTypes = []

) {
    const files = req.files;
    if (files && files.length > 0) {
        for (const file of files) {
            if (file.fieldname === file_name) {
                const fileExtension = file.mimetype.split('/')[1];
                if (allowedTypes.length > 0 && !allowedTypes.includes(fileExtension)) {
                    console.log(`File type not allowed: ${fileExtension}`);
                    return false;
                }
                const filename = uuidv4() + "_" + file.originalname.replace(/\s/g, "");
                let dirname = `./${uploadDir.UPLOAD_DIR}`;
                if (directory_name) {
                    dirname += `/${directory_name}`;
                }

                if (!fs.existsSync(dirname)) {
                    fs.mkdirSync(dirname, { recursive: true });
                }

                const filePath = `${dirname}/${filename}`;
                try {
                    fs.writeFileSync(filePath, file.buffer);
                    return filename;
                } catch (error) {
                    console.log(error);
                    return false;
                }
            }
        }
    } else {
        return false;
    }
};

export const delete_file = async function (file_path = "") {
    if (!file_path) {
        throw new Error("File path is required");
    }
    try {
        file_path = "./" + uploadDir.UPLOAD_DIR + "/" + file_path;
        if (fs.existsSync(file_path)) {
            await fs.promises.unlink(file_path);
            return true;
        } else {
            return false;
            // throw new Error("File does not exist");
        }
    } catch (error) {
        console.error("Error deleting file:", error);
        return false;
    }
};

export const sendMail = async function (to = [], subject = "", html = "", attachements = "None") {
    try {
        
        await credentailemailQueue.add({
            to,
            subject,
            html,
            attachements
        });

        console.log(`Email job added to the queue for ${to}`);
        return true;

    } catch (err) {
        console.log('send_mail error', err)
        return false
    }

}

export const getMailTemplate = async function (fileName, context) {
    const templatePath = path.join(__dirname, '../../views/emails', fileName);
    context.appName = process.env.APP_NAME;
    context.url = process.env.FRONTEND_BASE_URL;
    const mail_html = await ejs.renderFile(templatePath, context);

    return mail_html;
}

export const getDetailsDbConnection = async function (detailsDbName) {
    const sequelize = new Sequelize(detailsDbName, 'root', '', {
        host: 'localhost',
        dialect: 'mysql',
        port: 3306,
        logging: false,
    });

    let dbConnections = {};
    try {
        await sequelize.authenticate();
        // const models = loadModels(sequelize);
        // dbConnections[detailsDbName] = { sequelize, models };

        // return dbConnections[detailsDbName];

        return sequelize;
    } catch (error) {
        throw error;
    }
}
