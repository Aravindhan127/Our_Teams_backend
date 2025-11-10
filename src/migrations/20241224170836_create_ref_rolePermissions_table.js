
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('ref_rolePermissions', (table) => {
        table.increments('id').primary();
        table.integer('roleId').unsigned().notNullable();
        table.integer('permissionId').unsigned().notNullable();
        table.boolean('isActive').defaultTo(true);
        table.timestamp("updatedAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp("createdAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index(['roleId', 'permissionId']);
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('ref_rolePermissions');
};
