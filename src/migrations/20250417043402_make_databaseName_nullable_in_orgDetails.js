
exports.up = function (knex) {
    return knex.schema.alterTable('orgDetails', function (table) {
        table.string('databaseName').nullable().alter();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('orgDetails', function (table) {
        table.string('databaseName').notNullable().alter();
    });
};
