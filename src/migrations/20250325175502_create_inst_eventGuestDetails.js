
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_eventGuestDetails', (table) => {
        table.increments('eventGuestId').primary();
        table.integer('eventId').notNullable().index();
        table.integer('personId').nullable();
        table.string('firstName').nullable();
        table.string('lastName').nullable();
        table.string('userEmail').nullable();
        table.string('phone').nullable();
        table.string('companyUrl').nullable();
        table.string('jobTitle').nullable();
        table.integer('ticketId').nullable();
        table.string('qrCode').nullable();
        table.string('qrCodeImage').nullable();


        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_eventGuestDetails');
};