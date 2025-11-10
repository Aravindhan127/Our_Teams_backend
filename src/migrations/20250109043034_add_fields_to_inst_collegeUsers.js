
exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.string('profileUrl').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('profileUrl');
    });
};
