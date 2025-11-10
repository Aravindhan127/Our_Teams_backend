
exports.up = function (knex) {
    return knex.schema.alterTable('inst_userNotifications', (table) => {
        table.integer('senderId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userNotifications', (table) => {
        table.dropColumn('senderId');
    });
};
