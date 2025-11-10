
exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.integer('eventOrderId').nullable().default(0);
        table.decimal('ticketPrice', 10, 2).defaultTo(0);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.dropColumn('eventOrderId');
        table.dropColumn('ticketPrice');
    });
};
