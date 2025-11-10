exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('locations', (table) => {
        table.increments('locationId').primary();
        table.string('city', 200).notNullable().index();
        table.string('state', 200).notNullable().index();
        table.string('country', 200).notNullable().index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('locations');
};
