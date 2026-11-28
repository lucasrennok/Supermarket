import path from 'path';
import os from 'os';
import fs from 'fs';

// Ambiente de teste: SQLite em arquivo temporário.
process.env.DB_CLIENT = 'sqlite';
process.env.SQLITE_FILE = path.join(os.tmpdir(), `smkt-test-${process.pid}.sqlite`);
process.env.JWT_SECRET = 'test-secret';
process.env.DEV_USERNAME = 'dev';
process.env.DEV_PASSWORD = 'devpass123';

try {
  fs.unlinkSync(process.env.SQLITE_FILE);
} catch {
  /* arquivo ainda não existe */
}
