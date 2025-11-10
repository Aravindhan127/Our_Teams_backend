
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('orgAdmins', (table) => {
        table.increments('orgAdminId').primary();
        table.integer('orgId').unsigned().notNullable();
        table.string('firstName', 50).notNullable();
        table.string('lastName', 50).notNullable();
        table.string('userEmail', 255).notNullable().unique();
        table.string('password', 255).notNullable();
        table.integer('roleId').nullable();
        table.boolean('isActive').notNullable().defaultTo(true);
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('orgAdmins');
};
