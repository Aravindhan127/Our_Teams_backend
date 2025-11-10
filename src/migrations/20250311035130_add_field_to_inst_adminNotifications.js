

exports.up = function (knex) {
    return knex.schema.alterTable('inst_adminNotifications', (table) => {
        table.boolean('isGeneralNotification').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_adminNotifications', (table) => {
        table.dropColumn('isGeneralNotification');
    });
};
