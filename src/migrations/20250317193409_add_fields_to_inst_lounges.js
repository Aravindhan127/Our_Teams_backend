

exports.up = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.string('rejectReason').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.dropColumn('rejectReason');
    });
};


