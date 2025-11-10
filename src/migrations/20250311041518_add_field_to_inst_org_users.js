

exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.string('firstName').nullable();
        table.string('lastName').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('firstName');
        table.dropColumn('lastName');
    });
};
