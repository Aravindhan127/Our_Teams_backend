
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('appAdmins', (table) => {
        table.increments('appAdminId').primary();
        table.string('firstName', 50).notNullable();
        table.string('lastName', 50).notNullable();
        table.string('userEmail', 255).notNullable().unique();
        table.string('password', 255).notNullable();
        table.integer('roleId').nullable();
        table.boolean('isActive').defaultTo(true);
        table.timestamp("updatedAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp("createdAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index(['userEmail', 'isActive'], 'app_admin_index');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('appAdmins');
};
