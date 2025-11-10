exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventTickets', (table) => {
        table.boolean('isPaid').defaultTo(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventTickets', (table) => {
        table.dropColumn('isPaid');
    });
};
