exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('ref_filterLocations', (table) => {
        table.increments('locationId').primary();
        table.string('city', 50).notNullable();
        table.string('state', 50).notNullable();
        table.string('country', 50).notNullable();
        table.integer('zipcd').nullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('ref_filterLocations');
};
