
exports.up = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.boolean('isGuestQrScanned').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_eventGuestDetails', (table) => {
        table.dropColumn('isGuestQrScanned');
    });
};


