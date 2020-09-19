import Knex from 'knex';

//Create a 'product' table
export async function up(knex: Knex){
    return knex.schema.createTable('product', table => {
        table.increments('id').primary();
        table.string('name').notNullable();
        table.string('description').notNullable();

        table.string('image_url').notNullable();

        table.string('category')
            .notNullable()
            .references('name')
            .inTable('category')
            .onDelete('CASCADE')
            .onUpdate('CASCADE');

        table.string('username')
            .notNullable()
            .references('username')
            .inTable('user')
            .onDelete('CASCADE')
            .onUpdate('CASCADE');
    });
}

//Drop table when something gone wrong
export async function down(knex: Knex){
    return knex.schema.dropTable('product');
}
