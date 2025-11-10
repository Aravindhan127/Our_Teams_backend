exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_collegeUsers', (table) => {
        table.increments('userSeqId').primary();
        table.integer('personId').notNullable();
        table.integer('orgId').notNullable();
        table.string('userType', 15).notNullable();
        table.string('studentId', 50).nullable();
        table.string('employeeId', 50).nullable();
        table.string('deptId', 50).notNullable();
        table.string('degreeId', 50).notNullable();
        table.integer('passoutYear').nullable();
        table.string('profileBio', 300).nullable();
        table.string('status', 300).defaultTo('pending');
        table.date('enrollDt').nullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_collegeUsers');
};
