exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_pollOptions', (table) => {
        table.increments('pollOptionId').primary();
        table.integer('loungeId').notNullable().index();
        table.string('optionTag', 400).notNullable();
        table.integer('votesCount').defaultTo(0);
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_pollOptions');
};
