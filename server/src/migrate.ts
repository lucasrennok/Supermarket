import db from './database/connections';
import { migrate, normalizeMigrationNames } from './bootstrap';

(async () => {
  try {
    if (process.argv[2] === 'rollback') {
      await normalizeMigrationNames();
      await db.migrate.rollback();
      console.log('Rollback concluído.');
    } else {
      await migrate();
      console.log('Migrations aplicadas.');
    }
  } catch (err) {
    console.error('Erro nas migrations:', err);
    process.exitCode = 1;
  } finally {
    await db.destroy();
  }
})();
