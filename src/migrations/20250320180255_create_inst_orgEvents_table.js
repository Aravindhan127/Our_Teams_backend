
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_orgEvents', (table) => {
        table.increments('eventId').primary();
        table.integer('orgId').notNullable();
        table.integer('orgAdminId').notNullable().index();
        table.string('name').notNullable();
        table.text('description').nullable();
        table.date('startDate').nullable();
        table.date('endDate').nullable();
        table.string('address').nullable();
        table.string('city').nullable();
        table.string('state').nullable();
        table.string('country').nullable();
        table.string('latitude').nullable();
        table.string('longitude').nullable();
        table.string('eventImage').nullable();
        table.boolean('isPaid').defaultTo(false).index();
        table.string('promoCode').nullable();
        table.integer('maxParticipants').nullable();
        table.boolean('isCloseRegistration').defaultTo(false).index();
        table.boolean('isStripeAllowed').defaultTo(false).index();
        table.boolean('isRazorpayAllowed').defaultTo(false).index();
        table.boolean('isPaypalAllowed').defaultTo(false).index();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_orgEvents');
};
