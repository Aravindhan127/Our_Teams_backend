
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('ref_permissions', (table) => {
        table.increments('permissionId').primary();
        table.string('permissionName', 100).notNullable();
        table.string('description').nullable();
        table.timestamp("updatedAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp("createdAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index('permissionName');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('ref_permissions');
};
