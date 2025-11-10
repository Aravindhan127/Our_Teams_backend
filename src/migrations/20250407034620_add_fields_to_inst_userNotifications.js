
exports.up = function (knex) {
    return knex.schema.alterTable('inst_userNotifications', (table) => {
        table.integer('orgId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userNotifications', (table) => {
        table.dropColumn('orgId');
    });
};