exports.up = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.boolean('isDiscountInPercentage').default(false);
        table.boolean('isReusable').default(false);
        table.decimal('discountValue', 10, 2).notNullable();
        table.string('organizeBy').nullable();
        table.date('expireDate').nullable();
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('inst_orgEvents', (table) => {
        table.dropColumn('isDiscountInPercentage');
        table.dropColumn('isReusable');
        table.dropColumn('discountValue');
        table.dropColumn('organizeBy');
        table.dropColumn('expireDate');
    });
};
