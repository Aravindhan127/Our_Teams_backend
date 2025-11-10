
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_adminNotifications', (table) => {
        table.increments('notificationId').primary();
        table.string('notificationType').notNullable();
        table.integer('orgId').notNullable().index();
        table.boolean('isRead').defaultTo(false).index();
        table.integer('notificationIdentifier').nullable().index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_adminNotifications');
};
