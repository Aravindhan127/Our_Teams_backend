
exports.up = function (knex) {
    return knex.schema.alterTable('inst_filterTypes', (table) => {
        table.integer('orgId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_filterTypes', (table) => {
        table.dropColumn('orgId');
    });
};
