

exports.up = function (knex) {
    return knex.schema.alterTable('inst_userNotifications', (table) => {
        table.integer('notificationIdentifier').nullable().index();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userNotifications', (table) => {
        table.dropColumn('notificationIdentifier');
    });
};
