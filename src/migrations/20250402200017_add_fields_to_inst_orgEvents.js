
exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.string('agenda').nullable();
        table.string('eventUrl').nullable();
        table.string('organiserEmail').nullable();
        table.string('organiserPhone').nullable();
        table.string('organiserPhoneCountryCd').nullable();

    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.dropColumn('agenda');
        table.dropColumn('eventUrl');
        table.dropColumn('organiserEmail');
        table.dropColumn('organiserPhone');
        table.dropColumn('organiserPhoneCountryCd');
    });
};
