
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.string('privacyPolicyDoc').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.dropColumn('privacyPolicyDoc');
    });
};