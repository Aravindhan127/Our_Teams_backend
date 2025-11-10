exports.up = function (knex) {
    return knex.schema.alterTable('inst_loungeComments', (table) => {
        table.boolean('isAddedByAdmin').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_loungeComments', (table) => {
        table.dropColumn('isAddedByAdmin');
    });
};
