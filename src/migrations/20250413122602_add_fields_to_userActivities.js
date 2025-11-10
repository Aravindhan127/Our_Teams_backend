
exports.up = function (knex) {
    return knex.schema.alterTable('inst_userActivities', (table) => {
        table.integer('moduleId').nullable();
        table.string('moduleType').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_userActivities', (table) => {
        table.dropColumn('moduleId');
        table.dropColumn('moduleType');
    });
};