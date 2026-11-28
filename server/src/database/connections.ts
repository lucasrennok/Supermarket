import knex, { Knex } from 'knex';
import path from 'path';

/**
 * Banco por ambiente:
 *   - desenvolvimento -> SQLite (arquivo local, sem servidor)
 *   - produção        -> PostgreSQL
 *
 * Controlado por DB_CLIENT ('pg' para Postgres; qualquer outro valor usa SQLite).
 */
const usePostgres = process.env.DB_CLIENT === 'pg';

const base: Knex.Config = usePostgres
  ? {
      client: 'pg',
      connection: process.env.DATABASE_URL || {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
      },
      pool: { min: 0, max: 10 },
    }
  : {
      client: 'better-sqlite3',
      connection: {
        filename: process.env.SQLITE_FILE || path.resolve(__dirname, 'database.sqlite'),
      },
      useNullAsDefault: true,
    };

const db = knex({
  ...base,
  migrations: {
    directory: path.resolve(__dirname, 'migrations'),
    loadExtensions: ['.ts', '.js'],
  },
});

export default db;
