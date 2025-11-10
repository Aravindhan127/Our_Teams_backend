exports.up = function (knex) {
    return knex.schema.alterTable('inst_userEducations', (table) => {
        table.string('passoutYear', 4).nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userEducations', (table) => {
        table.dropColumn('passoutYear');
    });
};
