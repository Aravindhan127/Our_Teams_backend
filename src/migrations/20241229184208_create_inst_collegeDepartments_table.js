exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_collegeDepartments', (table) => {
        table.increments('deptId').primary();
        table.integer('orgId', 10).notNullable().index();
        table.string('deptName', 100).notNullable();
        table.boolean('isActive').defaultTo(true).notNullable().index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_collegeDepartments');
};
