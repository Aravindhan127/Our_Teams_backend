
exports.up = function (knex) {
    return knex.schema.alterTable('appUsers_temp', (table) => {
        table.date('dateOfBirth').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('appUsers_temp', (table) => {
        table.dropColumn('dateOfBirth');
    });
};
