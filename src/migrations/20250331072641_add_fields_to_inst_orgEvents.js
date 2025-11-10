
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.boolean('isOneDayEvent').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.dropColumn('isOneDayEvent');
    });
};
