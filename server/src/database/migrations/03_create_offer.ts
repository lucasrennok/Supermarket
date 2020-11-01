import Knex from 'knex';

//Create a 'offer' table
export async function up(knex: Knex){
    return knex.schema.createTable('offer', table => {
        table.increments('id').primary();
        table.float('price').notNullable();
        table.integer('quantity').notNullable();

        table.integer('product_id')
            .notNullable()
            .references('id')
            .inTable('product')
            .onUpdate('CASCADE')
            .onDelete('CASCADE');

        table.enu('quantity_type', ['kg', 'un', 'g']).notNullable();

        table.string('provider')
            .notNullable()
            .references('username')
            .inTable('user')
            .onUpdate('CASCADE')
            .onDelete('CASCADE');

        table.string('status').notNullable();
    });
}

//Drop table when something gone wrong
export async function down(knex: Knex){
    return knex.schema.dropTable('offer');
}
