
exports.up = function (knex) {
    return knex.schema.alterTable('ref_userRoles', (table) => {
        table.integer('orgId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('ref_userRoles', (table) => {
        table.dropColumn('orgId');
    });
};
