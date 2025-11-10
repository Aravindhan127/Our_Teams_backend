
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_eventSchedules', (table) => {
        table.increments('eventScheduleId').primary();
        table.string('eventDate').notNullable().index();
        table.string('startTime').notNullable();
        table.string('endTime').notNullable();
        table.integer('eventId').notNullable().index();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_eventSchedules');
};
