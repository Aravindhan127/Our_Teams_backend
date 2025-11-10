

exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.boolean('isUserInvited').default(false);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('isUserInvited');
    });
};
