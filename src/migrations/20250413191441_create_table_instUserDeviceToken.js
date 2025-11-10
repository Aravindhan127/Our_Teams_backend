exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_userDeviceTokens', function (table) {
        table.increments('deviceTokenId').primary();
        table.text('deviceToken').nullable();
        table.integer('orgId').nullable();
        table.integer('personId').nullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.index('deviceTokenId');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_userDeviceTokens');
};
