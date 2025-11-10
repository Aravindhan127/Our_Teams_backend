
exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.date('dateOfBirth').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('dateOfBirth');
    });
};
