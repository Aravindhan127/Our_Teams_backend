

exports.up = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.boolean('isExternalDbExist').default(false);
        table.string('dbHostName').nullable();
        table.string('dbUserName').nullable();
        table.string('dbPassword').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('orgDetails', (table) => {
        table.dropColumn('isExternalDbExist');
        table.dropColumn('dbHostName');
        table.dropColumn('dbUserName');
        table.dropColumn('dbPassword');
    });
};
