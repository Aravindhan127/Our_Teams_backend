exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_mailCompaigns', function (table) {
        table.increments('campaignId').primary();
        table.string('subject').nullable();
        table.text('content').nullable();
        table.integer('orgId').nullable();
        table.integer('orgAdminId').nullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index('campaignId');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_mailCompaigns');
};
