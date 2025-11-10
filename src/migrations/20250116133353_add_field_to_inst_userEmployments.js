
exports.up = function (knex) {
    return knex.schema.alterTable('inst_userEmployments', (table) => {
        table.string('state').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userEmployments', (table) => {
        table.dropColumn('state');
    });
};
