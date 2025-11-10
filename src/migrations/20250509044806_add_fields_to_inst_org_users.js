
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.boolean('isMailPrivate').default(false);
        table.boolean('isMobilePrivate').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('isMailPrivate');
        table.dropColumn('isMobilePrivate');
    });
};