import type { Knex } from 'knex';
export async function up(knex: Knex) {
  return knex.schema.createTable('product', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('description').notNullable();
    table.string('image_url').notNullable();
    table
      .string('category')
      .notNullable()
      .references('name')
      .inTable('category')
      .onUpdate('CASCADE')
      .onDelete('CASCADE');
  });
}
export async function down(knex: Knex) {
  return knex.schema.dropTable('product');
}
