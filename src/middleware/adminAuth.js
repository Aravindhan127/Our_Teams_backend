const jwToken = require('jsonwebtoken');
const { AppAdmin } = require('../models/index');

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
                    '/sign-up-otp-verify',
                    '/verify-forgot-password-otp',
                    '/reset-password',
                ].includes(req.path) && (decodedToken.loginType === "forgotPassword" || decodedToken.loginType === "userVerificationRequest")
                ) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Invalid token");
                }

                if (!["admin", "forgotPassword"].includes(decodedToken.loginType)) {
                    return generateResponse(req, res, StatusCodes.FORBIDDEN, false, "You have not authorized to access this API");

                } else if (decodedToken.loginType == "admin" || decodedToken.loginType == "forgotPassword") {

                    userObj = await AppAdmin.findOne({ where: { appAdminId: decodedToken.id } });
                    userObj.loginUserType = "admin";
                }

                if (!userObj) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Token mismatch");
                }

                if (!userObj.isActive) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "You have not authorized to access this API");
                }

                req.loggedInUser = userObj;
                return next();
            } catch (err) {
                return generateResponse(req, res, err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, "You have not authorized to access this API");
            }
        }
    });
};
