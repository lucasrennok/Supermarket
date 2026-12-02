import knex, { Knex } from 'knex';
import fs from 'fs';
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

/**
 * Migrations registradas SEM extensão no banco ("00_create_user", e não
 * "00_create_user.ts"/".js"). Assim o mesmo banco funciona tanto rodando em
 * TypeScript (dev/testes) quanto compilado em JavaScript (Docker/produção).
 */
const MIGRATIONS_DIR = path.resolve(__dirname, 'migrations');
const migrationSource: Knex.MigrationSource<string> = {
  async getMigrations() {
    return fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((f) => /\.(ts|js)$/.test(f) && !f.endsWith('.d.ts'))
      .sort();
  },
  getMigrationName(file) {
    return file.replace(/\.(ts|js)$/, '');
  },
  getMigration(file) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require(path.join(MIGRATIONS_DIR, file));
  },
};

const db = knex({ ...base, migrations: { migrationSource } });

export default db;
