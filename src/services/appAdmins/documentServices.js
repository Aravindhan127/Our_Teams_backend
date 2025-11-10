
const { adminAPIResponse } = require("../../constant/adminAPIResponse");
import {
    AppDocument,
    InstAdminNotification
} from "../../models";
import { sendOrgAdminNotification } from '../../helpers/admin-service';

const documentServices = {
    async updateDocs(req, res) {
        const { docsType, description } = req.body;

        const existingDoc = await AppDocument.findOne({
            where: { docsType },
        });

        let updateData;
        if (existingDoc) {
            updateData = await AppDocument.update({
                description,
            }, {
                where: { docsType: docsType }
            });
            updateData = await AppDocument.findOne({ where: { docsType } });
        } else {
            updateData = await AppDocument.create({
                docsType,
                description,
            });
        }

        // await InstAdminNotification.create({
        //     notificationType: docsType == 'privacy' ? 'privacyUpdate' : 'termsPolicyUpdate',
        //     orgId: 0,
        //     isGeneralNotification: true,
        //     notificationIdentifier: 0
        // });

        await sendOrgAdminNotification(req, res, 0, {
            notificationType: docsType == 'privacy' ? 'privacyUpdate' : 'termsPolicyUpdate',
            orgId: 0,
            isGeneralNotification: true,
            notificationIdentifier: 0
        });

        return {
            data: updateData
        }
    },

    async getDocsData(req, res) {
        const { docsType } = req.query;

        let docsData = await AppDocument.findOne({
            where: { docsType }
        });

        return {
            data: docsData
        }
    }

}

module.exports = documentServices;