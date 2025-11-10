
exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_orgMentors', function (table) {
        table.increments('orgMentorId').primary();
        table.integer('personId').nullable();
        table.integer('orgId').nullable();
        table.string('jobTitle').nullable();
        table.string('companyName').nullable();
        table.string('industry').nullable();
        table.integer('yearOfExperience').nullable();
        table.text('educationBackground').nullable();
        table.text('areaOfMentoring').nullable();
        table.string('skills').nullable();
        table.text('achievements').nullable();
        table.string('prefferedOfMentee').nullable();
        table.string('prefferedTopic').nullable();
        table.string('mentoringMode').nullable();
        table.string('availability').nullable();
        table.boolean('isAlreadyMentor').defaultTo(false);
        table.text('descExperience').nullable();
        table.string('status').defaultTo('pending');

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.index('orgMentorId');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_orgMentors');
};
