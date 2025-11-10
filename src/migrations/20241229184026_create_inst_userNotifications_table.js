
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_userNotifications', (table) => {
        table.increments('notificationId').primary();
        table.integer('personId', 10).notNullable().index();
        table.string('notificationType').notNullable();
        table.boolean('isRead').defaultTo(false).index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_userNotifications');
};
