
exports.up = function (knex) {
    return knex.schema.alterTable('orgAdmins', (table) => {
        table.boolean('isMailAllowed').default(true);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('orgAdmins', (table) => {
        table.dropColumn('isMailAllowed');
    });
};