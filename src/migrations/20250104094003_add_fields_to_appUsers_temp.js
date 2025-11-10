
exports.up = function (knex) {
    return knex.schema.alterTable('appUsers_temp', (table) => {
        table.string('linkedinProfileUrl').nullable();
        table.string('linkedinSocialId').nullable();
        table.string('password').nullable().alter();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('appUsers_temp', (table) => {
        table.dropColumn('linkedinProfileUrl');
        table.dropColumn('linkedinSocialId');
    });
};
