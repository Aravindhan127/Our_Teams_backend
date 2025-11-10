
exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.boolean('isMailAllowed').default(true);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('isMailAllowed');
    });
};