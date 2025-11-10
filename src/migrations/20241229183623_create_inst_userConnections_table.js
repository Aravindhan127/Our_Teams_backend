exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_userConnections', (table) => {
        table.increments('seqId').primary();
        table.integer('personId', 10).notNullable().index();
        table.integer('connxPersonId', 10).notNullable().index();
        table.integer('orgId', 10).nullable().index();
        table.enum('status', ['pending', 'accepted', 'rejected', 'blocked']).notNullable().defaultTo('pending');
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_userConnections');
};
