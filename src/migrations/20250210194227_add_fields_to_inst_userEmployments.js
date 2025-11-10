
exports.up = function (knex) {
    return knex.schema.alterTable('inst_userEmployments', (table) => {
        table.string('companyUrl').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userEmployments', (table) => {
        table.dropColumn('companyUrl');
    });
};
