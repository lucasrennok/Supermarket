import Knex from 'knex';

//Create a 'files' table
export async function up(knex: Knex){
    return knex.schema.createTable('user', table => {
        table.string('username').primary().notNullable();
        table.string('name').notNullable();
        table.string('email').notNullable().unique();
        table.string('password').notNullable();
        table.string('phone').notNullable().unique();
    });
}

//Drop table when something gone wrong
export async function down(knex: Knex){
    return knex.schema.dropTable('user');
}
