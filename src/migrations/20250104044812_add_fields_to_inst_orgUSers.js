
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.string('rejectReason').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('rejectReason');
    });
};
