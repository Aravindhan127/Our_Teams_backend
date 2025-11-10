
const { orgAdminAPIResponse } = require('../../constant/orgAdminAPIResponse');
const orgChapterServices = require('../../services/orgMaster/orgChapterServices');

const orgChapterController = {

    createOrgChapter: async (req, res) => {
        try {
            const chapterData = await orgChapterServices.createOrgChapter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.orgChapter.ORG_CHAPTER_ADDED_SUCCESS, chapterData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    editOrgChapter: async (req, res) => {
        try {
            const updatedChapterData = await orgChapterServices.editOrgChapter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.orgChapter.ORG_CHAPTER_UPDATED_SUCCESS, updatedChapterData);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    activeDeactiveOrgChapter: async (req, res) => {
        try {
            const responseData = await orgChapterServices.activeDeactiveOrgChapter(req, res);
            const { isActive } = responseData.data;
            return generateResponse(req, res, StatusCodes.OK, true, !isActive ? orgAdminAPIResponse.orgChapter.ORG_CHAPTER_ACTIVE_SUCCESS : orgAdminAPIResponse.orgChapter.ORG_CHAPTER_DEACTIVE_SUCCESS);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    deleteOrgChapter: async (req, res) => {
        try {
            await orgChapterServices.deleteOrgChapter(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.orgChapter.ORG_CHAPTER_DELETE_SUCCESS);
        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },

    getOrgChapters: async (req, res) => {
        try {
            const chapterData = await orgChapterServices.getOrgChapters(req, res);
            return generateResponse(req, res, StatusCodes.OK, true, orgAdminAPIResponse.orgChapter.FETCH_CHAPTER_LIST, chapterData);

        } catch (error) {
            return generateResponse(req, res, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR, false, error.message || orgAdminAPIResponse.INTERNAL_SERVER_ERROR);
        }
    },
}

module.exports = orgChapterController;