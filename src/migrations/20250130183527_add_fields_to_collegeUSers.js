
exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.boolean('isActive').default(true);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('isActive');
    });
};
