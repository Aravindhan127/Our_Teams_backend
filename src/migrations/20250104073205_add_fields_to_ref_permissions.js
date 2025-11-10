
exports.up = function (knex) {
    return knex.schema.alterTable('ref_permissions', (table) => {
        table.string('permissionFor', ['appAdmin', 'college', 'organisation']).nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('ref_permissions', (table) => {
        table.dropColumn('permissionFor');
    });
};
