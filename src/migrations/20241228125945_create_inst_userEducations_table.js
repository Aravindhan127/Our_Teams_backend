
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_userEducations', (table) => {
        table.increments('seqId').primary();
        table.integer('personId', 10).notNullable();
        table.string('institutionName', 250).notNullable();
        table.string('degree', 100).notNullable();
        table.string('department', 100).nullable();
        table.string('city', 50).nullable();
        table.string('state', 50).nullable();
        table.string('country', 50).nullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_userEducations');
};
