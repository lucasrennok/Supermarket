import Knex from 'knex';

//Create a 'history' table
export async function up(knex: Knex){
    return knex.schema.createTable('history', table => {
        table.increments('id').primary();
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.string('username').notNullable();
        table.string('action').notNullable();
    });
}

//Drop table when something gone wrong
export async function down(knex: Knex){
    return knex.schema.dropTable('history');
}
