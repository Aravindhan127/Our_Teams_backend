
exports.up = function (knex) {
    return knex.schema.alterTable('adminNotifications', (table) => {
        table.integer('appAdminId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('adminNotifications', (table) => {
        table.dropColumn('appAdminId');
    });
};