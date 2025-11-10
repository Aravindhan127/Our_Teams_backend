exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_orgChapters', function (table) {
        table.increments('chapterId').primary();
        table.string('chapterName', 50).notNullable();
        table.integer('orgId').notNullable();
        table.string('location', 50).notNullable();
        table.string('yearEstablished', 5).nullable();
        table.boolean('isActive').notNullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_orgChapters');
};
