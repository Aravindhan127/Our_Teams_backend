exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('verfiyCodes', (table) => {
        table.increments('personId').primary();
        table.integer('userId').nullable();
        table.string('userType').nullable();
        table.integer('verficationCd').nullable();
        table.boolean('resetCd').notNullable().defaultTo(false);
        table.boolean('cdVerified').notNullable().defaultTo(false);
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        table.index('personId');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('verfiyCodes');
};
