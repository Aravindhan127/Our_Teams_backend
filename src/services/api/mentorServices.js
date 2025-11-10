const { userApiResponses } = require('../../constant/userApiResponses');
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const { OrgDetail, AppUser } = require('../../models');
const CustomError = require('../../utils/customError');
const { StatusCodes } = require('http-status-codes');
const { uploadDir } = require('../../constant');

const mentorServices = {

    async updateMentorDetails(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const mentorData = req.body;

        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            let existingMentor = await db.InstOrgMentor.findOne({
                where: { personId: getInstOrgUserLogin.userSeqId, orgId }
            });

            let savedMentor;
            if (existingMentor) {
                await db.InstOrgMentor.update(
                    { ...mentorData },
                    {
                        where: { orgId, personId: getInstOrgUserLogin.userSeqId }
                    }
                );

                savedMentor = await db.InstOrgMentor.findOne({
                    where: { personId: getInstOrgUserLogin.userSeqId, orgId }
                });
            } else {
                savedMentor = await db.InstOrgMentor.create({
                    ...mentorData,
                    personId: getInstOrgUserLogin.userSeqId,
                    orgId,
                });
            }


            if (!savedMentor) {
                throw new CustomError(userApiResponses.INTERNAL_SERVER_ERROR, StatusCodes.INTERNAL_SERVER_ERROR);
            }

            return {
                data: { mentorData: savedMentor }
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    },

    async getMentorDetail(req, res) {
        const { orgId, personId } = req.loggedInUser;
        const sequelize = req.sequelizeInstance;
        const db = req.db;

        try {
            const getInstOrgUserLogin = await db.InstOrgUser.findOne({ where: { personId: personId, orgId: orgId } }) ||
                await db.InstCollegeUser.findOne({ where: { personId: personId, orgId: orgId } });

            let existingMentor = await db.InstOrgMentor.findOne({
                where: { personId: getInstOrgUserLogin.userSeqId, orgId }
            });

            return {
                data: { mentorData: existingMentor }
            };

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }
    }


}

module.exports = mentorServices;
