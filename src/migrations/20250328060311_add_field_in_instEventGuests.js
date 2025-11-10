exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.boolean('isAddedByAdmin').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.dropColumn('isAddedByAdmin');
    });
};
