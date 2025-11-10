exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('appUsers', (table) => {
        table.increments('personId').primary();
        table.string('firstName', 50).notNullable();
        table.string('lastName', 50).notNullable();
        table.string('userEmail', 255).notNullable().index();
        table.string('password', 255).notNullable();
        table.string('countryCd', 10).nullable();
        table.string('mobileNumber', 50).nullable();
        table.string('whatsApp', 50).nullable();
        table.string('linkedinUrl', 50).nullable();
        table.string('city', 50).nullable();
        table.string('state', 50).nullable();
        table.string('country', 50).nullable();
        table.string('profileUrl', 150).nullable();

        table.boolean('isActive').notNullable().defaultTo(true).index();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('appUsers');
};
