

exports.up = function (knex) {
    return knex.schema.alterTable('appUsers', (table) => {
        table.boolean('isUserOnline').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('appUsers', (table) => {
        table.dropColumn('isUserOnline');
    });
};
