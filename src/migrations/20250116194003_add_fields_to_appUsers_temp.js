

exports.up = function (knex) {
    return knex.schema.alterTable('appUsers_temp', (table) => {
        table.integer('orgId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('appUsers_temp', (table) => {
        table.dropColumn('orgId');
    });
};
