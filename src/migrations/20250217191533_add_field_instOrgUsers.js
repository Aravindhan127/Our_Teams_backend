
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.date('dateOfBirth').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('dateOfBirth');
    });
};
