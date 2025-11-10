exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_userEmployments', (table) => {
        table.increments('seqId').primary();
        table.integer('personId', 10).notNullable().index();
        table.string('jobTitle', 50).notNullable();
        table.string('companyName', 100).notNullable();
        table.date('startDate').nullable();
        table.date('endDate').nullable();
        table.string('city', 50).notNullable();
        table.string('country', 50).notNullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('inst_userEmployments');
};
