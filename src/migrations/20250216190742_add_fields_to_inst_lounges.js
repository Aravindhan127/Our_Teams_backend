

exports.up = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.boolean('isPollAllowMultipleAns').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.dropColumn('isPollAllowMultipleAns');
    });
};
