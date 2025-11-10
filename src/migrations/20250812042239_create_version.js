exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('versions', function (table) {
        table.increments('versionId').primary();
        table.string('deviceType', 100).notNullable();
        table.string('version', 100).nullable();
        table.integer('buildNumber').nullable();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.index('versionId');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('versions');
};
