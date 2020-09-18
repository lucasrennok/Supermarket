import Knex from 'knex';

//Create a 'category' table
export async function up(knex: Knex){
    return knex.schema.createTable('category', table => {
        table.string('name').primary();
        table.string('description').notNullable();
    });
}

//Drop table when something gone wrong
export async function down(knex: Knex){
    return knex.schema.dropTable('category');
}
