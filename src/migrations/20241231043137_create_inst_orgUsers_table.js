exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_orgUsers', (table) => {
        table.increments('userSeqId').primary();
        table.integer('personId').notNullable().index();
        table.integer('orgId').notNullable().index();
        table.string('profileBio', 300).nullable();
        table.string('job', 100).nullable().index();
        table.string('company', 100).nullable().index();
        table.string('companyUrl', 255).nullable();
        table.string('status', 300).defaultTo('pending');
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_orgUsers');
};
