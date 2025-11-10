exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_favouriteLounges', (table) => {
        table.increments('favoriteLoungeId').primary();
        table.integer('loungeId').notNullable().index();
        table.integer('orgId').notNullable().index();
        table.integer('personId').notNullable().index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_favouriteLounges');
};
