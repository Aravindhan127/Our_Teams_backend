
exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.boolean('isMsgNotificationAllowed').default(true);
        table.boolean('isEventNotificationAllowed').default(true);
        table.boolean('isNewsNotificationAllowed').default(true);
        table.boolean('isPostNotificationAllowed').default(true);
        table.boolean('isNetworkNotificationAllowed').default(true);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('isMsgNotificationAllowed');
        table.dropColumn('isEventNotificationAllowed');
        table.dropColumn('isNewsNotificationAllowed');
        table.dropColumn('isPostNotificationAllowed');
        table.dropColumn('isNetworkNotificationAllowed');
    });
};