
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_filterTypes', (table) => {
        table.increments('filterId').primary();
        table.string('filterCategory', 150).notNullable();
        table.string('filterValue', 300).notNullable();
        table.boolean('isActive').notNullable().defaultTo(true);
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_filterTypes');
};
