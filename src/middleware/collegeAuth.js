const jwToken = require('jsonwebtoken');
const { CollegeAdmin, College } = require('../models/index');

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

                if (!["college", "forgotPassword", "collegeSubAdmin"].includes(decodedToken.loginType)) {
                    return generateResponse(req, res, StatusCodes.FORBIDDEN, false, "You have not authorized to access this API");

                } else if (decodedToken.loginType == "college") {
                    userObj = await College.findOne({ where: { id: decodedToken.id } });
                    userObj.loginUserType = "college";
                } else if (decodedToken.loginType == "collegeSubAdmin") {

                    userObj = await CollegeAdmin.findOne({ where: { id: decodedToken.id } });
                    userObj.loginUserType = "collegeSubAdmin";

                }

                if (!userObj) {
                    return generateResponse(req, res, StatusCodes.UNAUTHORIZED, false, "Token mismatch");
                }

                if (userObj.isDeleted) {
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
