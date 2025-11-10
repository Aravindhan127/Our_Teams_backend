
exports.up = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.boolean('isCreatedByAdmin').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.dropColumn('isCreatedByAdmin');
    });
};
