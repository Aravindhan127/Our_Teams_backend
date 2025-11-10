

exports.up = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.text('pollQuestion').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_lounges', (table) => {
        table.dropColumn('pollQuestion');
    });
};
