

exports.up = function (knex) {
    return knex.schema.alterTable('inst_mailCompaigns', (table) => {
        table.string('userType').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_mailCompaigns', (table) => {
        table.dropColumn('userType');
    });
};
