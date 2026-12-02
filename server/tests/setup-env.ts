import path from 'path';
import os from 'os';
import fs from 'fs';

// Ambiente de teste: SQLite em arquivo temporário (padrão) ou PostgreSQL
// quando TEST_DB_CLIENT=pg (usa DATABASE_URL ou DB_HOST/DB_PORT/...).
// Rodar nos dois bancos garante que o código funciona igual em dev e prod.
process.env.DB_CLIENT = process.env.TEST_DB_CLIENT === 'pg' ? 'pg' : 'sqlite';
process.env.SQLITE_FILE = path.join(os.tmpdir(), `smkt-test-${process.pid}.sqlite`);
process.env.JWT_SECRET = 'test-secret';
process.env.DEV_USERNAME = 'dev';
process.env.DEV_PASSWORD = 'devpass123';

try {
  fs.unlinkSync(process.env.SQLITE_FILE);
} catch {
  /* arquivo ainda não existe */
}
