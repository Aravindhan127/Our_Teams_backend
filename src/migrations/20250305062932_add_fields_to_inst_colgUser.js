

exports.up = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.integer('chapterId').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_collegeUsers', (table) => {
        table.dropColumn('chapterId');
    });
};
