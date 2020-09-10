import Knex from 'knex';

//Create a 'files' table
export async function up(knex: Knex){
    return knex.schema.createTable('user', table => {
        table.string('user').notNullable();

        table.string('password').notNullable();
    });
}

//Drop table when something gone wrong
export async function down(knex: Knex){
    return knex.schema.dropTable('user');
}
