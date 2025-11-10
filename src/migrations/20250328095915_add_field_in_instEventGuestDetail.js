exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.boolean('addedBy').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.dropColumn('addedBy');
    });
};
