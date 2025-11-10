
import {
    OrgAdmin,
    OrgDetail,
    InstAdminNotification
} from '../models';
const { multiDBwithAssociation } = require('../models/org/index');

export const sendOrgAdminNotification = async (
    req,
    res,
    orgId,
    payload,
    notificationType = null,
    extraData = {}
) => {
    try {
        const moment = require('moment');
        let adminEmails = [];
        let dbObj = req.db;

        const getAdminData = await OrgAdmin.findAll({
            where: {
                isActive: true,
                ...(orgId && { orgId })
            }
        });


        for (const admin of getAdminData) {
            const notificationPayload = {
                ...payload,
                orgAdminId: admin.orgAdminId
            };

            adminEmails.push(admin.userEmail);
            if (!orgId || orgId <= 0) {
                const orgDetails = await OrgDetail.findOne({ where: { orgId: admin.orgId } });
                if (!orgDetails || !orgDetails.databaseName) continue;

                try {
                    if (!orgDetails?.databaseName) return;
                    const { db, sequelize } = await multiDBwithAssociation(orgDetails.databaseName || process.env.DB_NAME, orgDetails);
                    await db.InstAdminNotification.create(notificationPayload);
                    // await sequelize.close();
                } catch (err) {
                    console.error(`Error writing notification for orgId ${admin.orgId}:`, err);
                }
            } else {
                try {
                    await dbObj.InstAdminNotification.create(notificationPayload);
                } catch (err) {
                    console.error(`Error writing notification for provided orgId ${orgId}:`, err);
                }
            }

            let content = null;
            let subject = null;
            if (notificationType === 'instUserRegister' && admin.userEmail) {

                content = `<h2 style=\"color: #E67E22;\">New Registration Request</h2>
                <p>Dear ${admin.firstName + ' ' + admin.lastName},</p>
                <p>A new user has submitted a registration request to join your platform.</p>
                <p>Please log in to your admin panel to review and take the appropriate action.</p>
                <p>Best regards,<br><strong>HiQLynks Team</strong></p>
                <hr>
                </p>`;

                subject = 'New Registration Request Received';

                // } else if (notificationType === 'loungeCreated' && adminEmails.length) {

                //     content = `
                //         <h2 style="color: #E67E22;">New Registration Request</h2>
                //         <p>Dear ${admin.firstName} ${admin.lastName},</p>
                //         <p>A new lounge registration request has been received. Please review and proceed accordingly.</p>
                //         <p>Best regards,<br><strong>HiQLynks Team</strong></p>
                //         <hr>
                //         `;

                //     subject = 'New Lounge Request Received';

            } else if ((
                notificationType === 'pollcreated' ||
                notificationType === 'loungeCreated'
            ) && admin.userEmail) {

                content = `
                    <p>Dear ${admin.firstName} ${admin.lastName},</p>
                    <p>A new post has been submitted by a user and is currently awaiting your review.</p><br>

                    <p>Post Details:</p>
                    <p>Title: ${extraData.title}</p>
                    <p>Submitted By: ${extraData.userName}</p>
                    <p>Email: ${extraData.userEmail}</p>
                    ${extraData.deptName ? `<p>Program: ${extraData.deptName}</p>` : ''}
                    ${extraData.passoutYear ? `<p>Batch: ${extraData.passoutYear}</p>` : ''}
                    <p>Date of Submission: ${moment().format('DD-MM-YYYY')}</p><br>

                    <p>Best regards,<br><strong>HiQLynks Team</strong></p>
                    <hr>
                    `;

                subject = 'New Lounge Pending Approval';

            } else if (notificationType === 'rejectedProfileUpdate' && admin.userEmail) {

                content = `<h2 style=\"color: #E67E22;\">Report User Approval</h2>
                <p>Dear ${admin.firstName + ' ' + admin.lastName},</p>
                <p>A reported user has submitted update request to join your platform.</p>
                <p>Please log in to your admin panel to review and take the appropriate action.</p>
                <p>Best regards,<br><strong>HiQLynks Team</strong></p>
                <hr>
                </p>`;

                subject = 'Report user Request';

            } else if (notificationType === 'closedLounge' && admin.userEmail) {

                content = `<h2 style=\"color: #E67E22;\">Report User Approval</h2>
                <p>Dear ${admin.firstName + ' ' + admin.lastName},</p>
                <p>A user has closed lounge from their list.</p>
                <p>Please log in to your admin panel to review and take the appropriate action.</p>
                <p>Best regards,<br><strong>HiQLynks Team</strong></p>
                <hr>
                </p>`;

                subject = 'Close Lounge';

            } else if (notificationType === 'collegeUserRegister' && admin.userEmail) {

                content = `<p>Dear ${admin.firstName + ' ' + admin.lastName},</p>
                <p>A new registration request has been submitted and is currently awaiting your review.</p><br>
                <p>User Details:</p>
                <p>Name: ${extraData.userName}</p>
                <p>Email: ${extraData.userEmail}</p>
                <p>Program: ${extraData.deptName}</p>
                <p>Batch: ${extraData.passoutYear}</p>
                <p>College Id: ${extraData.studentId}</p>
                <p>Date of Submission: ${moment().format('DD-MM-YYYY')}</p><br>

                <p>Please log in to the admin portal to review and take the necessary action.</p>
                <p>Thank you for your attention.</p>

                <p>Best regards,<br><strong>HiQLynks Team</strong></p>
                <hr>
                </p>`;

                subject = 'New User Registration Pending Approval';

            }

            const mail_html = content ? await getMailTemplate('common-template.ejs', {
                contentFromCkeditor: content,
            }) : null;
            mail_html && sendMail(admin.userEmail, subject, mail_html);

        }


        return;
    } catch (error) {
        return error;
    }
};
