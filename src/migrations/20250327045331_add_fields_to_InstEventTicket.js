exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventTickets', (table) => {
        table.integer('remainingQuantity').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventTickets', (table) => {
        table.dropColumn('remainingQuantity');
    });
};
