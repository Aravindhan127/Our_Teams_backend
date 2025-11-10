
exports.up = function (knex) {
    return knex.schema.alterTable('inst_adminNotifications', (table) => {
        table.integer('orgAdminId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_adminNotifications', (table) => {
        table.dropColumn('orgAdminId');
    });
};