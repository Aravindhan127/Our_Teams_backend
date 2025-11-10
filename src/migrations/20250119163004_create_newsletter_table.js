exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_newsLetters', (table) => {
        table.increments('newsletterId').primary();
        table.integer('orgId').notNullable();
        table.string('title', 350).notNullable();
        table.text('content').notNullable();
        table.string('newsMediaUrl').notNullable();
        table.string('category', 100).notNullable();
        table.string('author', 100).notNullable();
        table.string('upload').nullable();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_newsLetters');
};
