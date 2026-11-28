import type { Knex } from 'knex';
export async function up(knex: Knex) {
  return knex.schema.createTable('category', (table) => {
    table.string('name').primary();
    table.string('description').notNullable();
  });
}
export async function down(knex: Knex) {
  return knex.schema.dropTable('category');
}
