
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_eventTickets', (table) => {
        table.increments('ticketId').primary();
        table.integer('eventId').notNullable().index();
        table.integer('categoryId').notNullable().index();
        table.text('description').nullable();
        table.integer('quantity').nullable();
        table.decimal('price', 10, 2).notNullable();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_eventTickets');
};
