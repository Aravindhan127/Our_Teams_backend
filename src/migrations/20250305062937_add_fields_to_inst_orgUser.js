

exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.integer('chapterId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgUsers', (table) => {
        table.dropColumn('chapterId');
    });
};
