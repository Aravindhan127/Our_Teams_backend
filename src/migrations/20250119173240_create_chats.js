exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('inst_chats', (table) => {
        table.increments('msgId').primary();
        table.integer('senderId').notNullable().index();
        table.integer('receiverId').notNullable().index();
        table.integer('orgId').notNullable().index();
        table.text('message').nullable();
        table.string('msgType').notNullable();
        table.string('mediaUrl').nullable();
        table.boolean('isReadByReceiver').default(false).index();

        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('inst_chats');
};
