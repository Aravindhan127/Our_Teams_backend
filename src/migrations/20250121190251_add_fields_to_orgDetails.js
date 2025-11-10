

exports.up = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.dropColumn('adminName');

        table.string('adminFirstName').notNullable();
        table.string('adminLastName').notNullable();
        table.string('adminPhone').notNullable();
        table.integer('totalAlumniCount').nullable();
        table.boolean('isApproved').default(false);
        table.boolean('isRejected').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.dropColumn('adminFirstName');
        table.dropColumn('adminLastName');
        table.dropColumn('adminPhone');
        table.dropColumn('totalAlumniCount');
        table.dropColumn('isApproved');
        table.dropColumn('isRejected');

        table.string('adminName').notNullable();
    });
};
