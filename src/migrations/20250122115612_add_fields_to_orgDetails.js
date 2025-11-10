
exports.up = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.boolean('isActiveAlumniAssociations').defaultTo(false).index();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.dropColumn('isActiveAlumniAssociations');
    });
};
