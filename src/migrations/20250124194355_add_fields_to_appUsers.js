
exports.up = function (knex) {
    return knex.schema.alterTable('appUsers', (table) => {
        table.date('dateOfBirth').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('appUsers', (table) => {
        table.dropColumn('dateOfBirth');
    });
};
