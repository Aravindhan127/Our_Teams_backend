exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_collegePrograms', (table) => {
        table.increments('colgProgramId').primary();
        table.string('collegeId', 50).notNullable();
        table.string('programName', 150).notNullable();
        table.integer('programCount').notNullable();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_collegePrograms');
};
