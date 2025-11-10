
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.boolean('isActive').default(true);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('isActive');
    });
};
