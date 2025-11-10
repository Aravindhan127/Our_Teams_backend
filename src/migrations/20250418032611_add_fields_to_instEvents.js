
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.boolean('isVirtualEvent').default(false);
        table.string('zoomUrl').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.dropColumn('isVirtualEvent');
        table.dropColumn('zoomUrl');
    });
};