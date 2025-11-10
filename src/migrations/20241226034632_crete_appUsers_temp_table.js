
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('appUsers_temp', (table) => {
        table.increments('personId').primary();
        table.string('firstName', 50).notNullable().index();
        table.string('lastName', 50).notNullable().index();
        table.string('userEmail', 255).notNullable();
        table.string('password', 255).notNullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('appUsers_temp');
};
