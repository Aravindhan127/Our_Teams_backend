
const commonDataServices = require('../services/commonDataServices');
const { adminAPIResponse } = require('../constant/adminAPIResponse');

const commonDataController = {
    getCommonData: async (req, res) => {
        try {
            const adminData = await commonDataServices.getCommonData(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.GET_DATA_SUCCESS, adminData);

        } catch (error) {
            return generateResponse(req, res, StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    runMigrations: async (req, res) => {
        try {
            const adminData = await commonDataServices.runMigrations(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.RUN_MIGRATIONS, adminData);

        } catch (error) {
            return generateResponse(req, res, StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    unsubscribeEmail: async (req, res) => {
        try {
            const orgName = await commonDataServices.unsubscribeEmail(req, res);
            console.log('orgName', orgName)
            return res.status(200).send(`
                <html lang="en">
                <body>
                    <div class="container">
                        <h2 class="success">${adminAPIResponse.UNSUBSCRIBE_USER_EMAIL + orgName}</h2>
                    </div>
                </body>
                </html>
            `);
        } catch (error) {
            return generateResponse(req, res, StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getDeviceVersion: async (req, res) => {
        try {
            const responseData = await commonDataServices.getDeviceVersion(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.GET_DATA_SUCCESS, responseData);

        } catch (error) {
            return generateResponse(req, res, StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    updateDeviceVersion: async (req, res) => {
        try {
            const responseData = await commonDataServices.updateDeviceVersion(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, adminAPIResponse.UPDATE_DATA_SUCCESS, responseData);

        } catch (error) {
            return generateResponse(req, res, StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || adminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

}

module.exports = commonDataController;