
exports.up = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.string('rejectNotes', 500).nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.dropColumn('rejectNotes');
    });
};
