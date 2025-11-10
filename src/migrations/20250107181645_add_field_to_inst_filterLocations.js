
exports.up = function (knex) {
    return knex.schema.alterTable('inst_filterLocations', (table) => {
        table.integer('orgId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_filterLocations', (table) => {
        table.dropColumn('orgId');
    });
};
