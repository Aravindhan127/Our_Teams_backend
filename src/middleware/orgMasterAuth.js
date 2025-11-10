const jwToken = require('jsonwebtoken');
const { OrgAdmin, OrgDetail } = require('../models/index');
const { multiDBwithAssociation } = require('../models/org/index');

module.exports = async function (req, res, next) {
    let token = null;
    if (req.headers && req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        if (parts.length === 2) {
            const [scheme, credentials] = parts;

            if (/^Bearer$/i.test(scheme)) {
                token = credentials;
            } else {
                return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Format is Authorization: Bearer [token]");
            }
        } else {
            return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Format is Authorization: Bearer [token]");
        }
    }

    jwToken.verify(token, process.env.JWT_SECRET || 'yourFallbackSecret', async (err, decodedToken) => {
        if (err) {
            if (err.name === "TokenExpiredError") {
                return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Token has expired");
            } else {
                return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Invalid token");
            }
        } else {
            req.token = decodedToken;
            if (!decodedToken || !decodedToken.id) {
                return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Token mismatch");
            }

            try {
                var userObj = null;
                if (![
                    '/verify-forgot-password-otp',
                    '/reset-password',
                ].includes(req.path) && (decodedToken.loginType === "forgotPassword")
                ) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Invalid token");
                }

                if (!["orgAdmin", "forgotPassword"].includes(decodedToken.loginType)) {
                    return generateResponse(req, res, StatusCodes.FORBIDDEN, false, "You have not authorized to access this API");

                } else if (["orgAdmin", "forgotPassword"].includes(decodedToken.loginType)) {
                    userObj = await OrgAdmin.findOne({
                        where: { orgAdminId: decodedToken.id },
                        include: [{
                            model: OrgDetail,
                            as: 'orgDetails',
                            attributes: ['orgId', 'isActive', 'orgName', 'orgType', 'databaseName', 'dbPassword', 'dbHostName', 'dbUserName', 'isExternalDbExist', 'websiteUrl', 'adminFirstName', 'adminLastName']
                        }]
                    });
                    userObj.loginUserType = "orgAdmin";
                    userObj.orgId = userObj.orgId;
                    userObj.orgType = userObj.orgDetails.orgType;
                    userObj.adminFirstName = userObj.orgDetails.adminFirstName;
                    userObj.adminLastName = userObj.orgDetails.adminLastName;

                    if (!req.sequelize) {
                        const { db, sequelize } = await multiDBwithAssociation(userObj.orgDetails.databaseName || process.env.DB_NAME, userObj.orgDetails);
                        req.sequelizeInstance = sequelize;
                        req.db = db;
                    }
                    userObj.databaseName = userObj.orgDetails.databaseName;
                    userObj.orgName = userObj.orgDetails.orgName;
                    userObj.websiteUrl = userObj.orgDetails.websiteUrl;
                }

                if (!userObj) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Token mismatch");
                }

                if (userObj.isDeleted || !userObj?.orgDetails.isActive) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "User have no rights to access this application");
                }

                req.loggedInUser = userObj;
                return next();
            } catch (err) {
                console.log('err', err)
                return generateResponse(req, res, err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, "User have no rights to access this application");
            }
        }
    });
};
