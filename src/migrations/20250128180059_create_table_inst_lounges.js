exports.up = async function (knex) {
    await knex.schema.createTable('inst_lounges', (table) => {
        table.increments('loungeId').primary();
        table.integer('personId').notNullable();
        table.string('title').nullable();
        table.text('description').nullable();
        table.integer('noOfComments').notNullable().defaultTo(0);
        table.string('longueType').notNullable();
        table.integer('orgId').notNullable();
        table.string('status').notNullable().defaultTo('pending');
        table.timestamp('createdAt').defaultTo(knex.fn.now());
        table.timestamp('updatedAt').defaultTo(knex.fn.now());
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTable('inst_lounges');
};
