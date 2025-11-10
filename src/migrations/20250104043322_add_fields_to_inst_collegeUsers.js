
exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.string('rejectReason').nullable();
        table.enum('currentStatus', ['employee', 'higherStudy', 'entrepreneur']).nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('rejectReason');
        table.dropColumn('currentStatus');
    });
};
