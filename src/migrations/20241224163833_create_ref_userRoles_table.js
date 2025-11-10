
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('ref_userRoles', (table) => {
        table.increments('roleId').primary();
        table.string('roleName', 100).notNullable();
        table.string('description').nullable();
        table.timestamp("updatedAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp("createdAt").defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index('roleName');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('ref_userRoles');
};
