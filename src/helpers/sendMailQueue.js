const Queue = require('bull');
const nodemailer = require('nodemailer');


const emailQueue = new Queue('emailQueue', {
    redis: {
        host: '127.0.0.1',
        port: 6379,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
    },
});


emailQueue.process(async (job) => {
    const { to, subject, html, attachments } = job.data;
    console.log(to, subject, html, attachments++);

    if (!to || !subject || !html) {
        console.log('Missing email data, skipping job.');
        return false;
    }

    const transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST || 'smtp.gmail.com',
        port: process.env.MAIL_PORT || 465,
        secure: true, // true for port 465, false for 587
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS,
        },
    });

    await transporter.verify();
    console.log('✅ SMTP connection verified');

    const info = await transporter.sendMail({
        from: process.env.MAIL_USER,
        to,
        subject,
        html,
        attachments,
    });

    console.log(`📧 Email sent successfully to ${to}: ${info.messageId}`);
});

// log job status
emailQueue.on('completed', (job) => console.log(`✅ Job completed for ${job.data.to}`));
emailQueue.on('failed', (job, err) => console.error(`❌ Job failed for ${job.data.to}`, err));

module.exports = emailQueue;
