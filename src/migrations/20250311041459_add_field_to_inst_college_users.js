

exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.string('firstName').nullable();
        table.string('lastName').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('firstName');
        table.dropColumn('lastName');
    });
};
