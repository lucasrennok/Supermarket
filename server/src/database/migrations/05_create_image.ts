import type { Knex } from 'knex';

// Imagens enviadas pelo app (produtos e usuários). Ficam no banco, e não no disco do
// servidor, para não sumirem quando o container é recriado (Docker/AWS).
export async function up(knex: Knex) {
  return knex.schema.createTable('image', (table) => {
    table.increments('id').primary();
    table.string('mime').notNullable();
    table.binary('data').notNullable();
    table.integer('size').notNullable();
    table.string('uploaded_by').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex) {
  return knex.schema.dropTable('image');
}
