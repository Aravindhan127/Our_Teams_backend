exports.up = function (knex) {
    return knex.schema.alterTable('inst_favouriteLounges', (table) => {
        table.boolean('isAddedByAdmin').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_favouriteLounges', (table) => {
        table.dropColumn('isAddedByAdmin');
    });
};
