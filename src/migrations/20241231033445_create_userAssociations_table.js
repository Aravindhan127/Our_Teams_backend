
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('userAssociations', (table) => {
        table.increments('seqId').primary();
        table.integer('personId').notNullable().index();
        table.integer('orgId').notNullable().index();
        table.integer('chapterId').nullable();
        table.integer('instUserId').nullable();
        table.string('status').nullable();
        table.boolean('isActive').notNullable().defaultTo(true);
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('userAssociations');
};
