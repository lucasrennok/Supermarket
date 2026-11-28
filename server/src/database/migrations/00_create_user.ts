import type { Knex } from 'knex';
export async function up(knex: Knex) {
  return knex.schema.createTable('user', (table) => {
    table.string('username').primary();
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table.string('password').notNullable();
    table.string('phone').notNullable().unique();
    table.string('type').notNullable();
    table.string('image_url').notNullable();
  });
}
export async function down(knex: Knex) {
  return knex.schema.dropTable('user');
}
