exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.renameColumn('companyUrl', 'companyName');
        table.string('phoneCountry');
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.dropColumn('companyUrl');
        table.dropColumn('phoneCountry')
    });
};
