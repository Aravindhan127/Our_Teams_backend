const jwToken = require('jsonwebtoken');
const { AppUser, AppUserTemp, UserAssociation, OrgDetail } = require('../models/index');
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
                    '/reset-password',
                    '/sign-up-otp-verify',
                    '/verify-forgot-password-otp',
                    '/reset-password',
                ].includes(req.path) && (["registerVerificationRequest", "userVerificationRequest"].includes(decodedToken.loginType))
                ) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Invalid token");
                }

                if (!["user", "userVerificationRequest", "registerVerificationRequest"].includes(decodedToken.loginType)) {
                    return generateResponse(req, res, StatusCodes.FORBIDDEN, false, "You have not authorized to access this API");

                } else if (decodedToken.loginType == "user") {

                    if (decodedToken.loginType == "user" && !req.headers.orgid) {
                        return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "orgId is required in header");
                    }
                    let getUserExist = await UserAssociation.findOne({
                        where: {
                            orgId: req.headers.orgid,
                            personId: decodedToken.id,
                            status: 'accepted',
                            isActive: true
                        },
                        include: [{
                            model: OrgDetail, as: 'orgDetail',
                            attributes: ['orgId', 'orgName', 'orgType', 'databaseName', 'dbPassword', 'dbHostName', 'dbUserName', 'isExternalDbExist', 'orgEmail', 'orgCode', 'isApproved', 'isActive']
                        }]
                    });

                    if (!getUserExist && ![
                        '/user-organisation-register',
                        '/user-college-register',
                        '/get-profile',
                        '/get-common-list-data',
                        '/get-org-common-data',
                        '/organisation-user-update',
                        '/college-user-update',
                        '/verify-forgot-password-otp',
                        '/get-org-chapters',
                        '/manage-device-token'
                    ].includes(req.path)) {
                        return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "uff...sorry you are not register for this organisation");
                    }

                    if (getUserExist && !getUserExist?.orgDetail.isActive) {
                        return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "uff...You can't access in-active organisation's data ");
                    }

                    userObj = await AppUser.findByPk(decodedToken.id);

                    userObj.loginUserType = "user";
                    userObj.orgId = req.headers.orgid;
                    userObj.databaseName = getUserExist?.orgDetail.databaseName;
                    userObj.orgType = getUserExist?.orgDetail.orgType;

                    let orgDetails = getUserExist?.orgDetail;
                    if (!getUserExist?.orgDetail) {
                        orgDetails = await OrgDetail.findOne({ where: { orgId: req.headers.orgid } });
                    } else {
                        orgDetails = getUserExist?.orgDetail;
                    }

                    if (!req.sequelize && orgDetails) {
                        const { db, sequelize } = await multiDBwithAssociation(orgDetails.databaseName || process.env.DB_NAME, orgDetails);
                        req.sequelizeInstance = sequelize;
                        req.db = db;
                    }
                    userObj.databaseName = orgDetails?.databaseName;

                } else if (decodedToken.loginType == "registerVerificationRequest") {

                    userObj = await AppUserTemp.findOne({ where: { personId: decodedToken.id } });
                    userObj.isActive = true;
                    userObj.loginUserType = "registerVerificationRequest";
                } else if (decodedToken.loginType == "userVerificationRequest") {

                    userObj = await AppUser.findOne({ where: { personId: decodedToken.id } });
                    userObj.isActive = true;
                    userObj.loginUserType = "userVerificationRequest";
                }

                if (!userObj) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Token mismatch");
                }

                if (!userObj.isActive) {

                    console.log('err1', err)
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
