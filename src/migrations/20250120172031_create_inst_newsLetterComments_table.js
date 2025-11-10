exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_newsLetterComments', (table) => {
        table.increments('newsCommentId').primary();
        table.integer('newsletterId').notNullable().index();
        table.integer('orgId').notNullable().index();
        table.string('comment', 400).notNullable();
        table.integer('personId').notNullable().index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_newsLetterComments');
};
