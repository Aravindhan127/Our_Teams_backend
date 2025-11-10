exports.up = async function (knex) {
    await knex.schema.createTable('inst_loungeMedia', (table) => {
        table.increments('loungeMediaId').primary();
        table.integer('loungeId').notNullable();
        table.string('mediaPath').notNullable();
        table.integer('mediaSize').notNullable();
        table.timestamp('createdAt').defaultTo(knex.fn.now());
        table.timestamp('updatedAt').defaultTo(knex.fn.now());
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTable('inst_loungeMedia');
};
