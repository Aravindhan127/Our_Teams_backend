exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.dropColumn('isPaid');
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.boolean('isPaid').defaultsTo(false);
    });
};
