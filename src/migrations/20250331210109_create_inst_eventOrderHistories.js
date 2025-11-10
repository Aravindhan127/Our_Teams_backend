exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_eventOrderHistories', function (table) {
        table.increments('eventOrderId').primary();
        table.integer('eventId').notNullable();
        table.integer('orgId').notNullable();
        table.integer('orderBy').notNullable();
        table.decimal('totalAmount', 10, 2).defaultTo(0);
        table.decimal('discountAmount', 10, 2).defaultTo(0);
        table.decimal('netAmount', 10, 2).defaultTo(0);
        table.boolean('isOrderByAdmin').notNullable().defaultTo(false);
        table.string('status').notNullable().defaultTo('inProgress');
        table.string('paymentType').notNullable().defaultTo('stripe');
        table.string('transactionId').nullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index('eventId');
        table.index('orderBy');
        table.index('status');
        table.index('paymentType');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_eventOrderHistories');
};
