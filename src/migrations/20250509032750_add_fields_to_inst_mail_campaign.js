

exports.up = function (knex) {
    return knex.schema.alterTable('inst_mailCompaigns', (table) => {
        table.text('selectedUserIds').nullable();
        table.integer('degreeId').nullable();
        table.integer('deptId').nullable();
        table.integer('passoutYear').nullable();
        table.string('campaignType').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_mailCompaigns', (table) => {
        table.dropColumn('selectedUserIds');
        table.dropColumn('degreeId');
        table.dropColumn('deptId');
        table.dropColumn('passoutYear');
        table.dropColumn('campaignType');
    });
};
