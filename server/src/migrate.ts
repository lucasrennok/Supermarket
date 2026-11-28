import db from './database/connections';

(async () => {
  try {
    if (process.argv[2] === 'rollback') {
      await db.migrate.rollback();
      console.log('Rollback concluído.');
    } else {
      await db.migrate.latest();
      console.log('Migrations aplicadas.');
    }
  } catch (err) {
    console.error('Erro nas migrations:', err);
    process.exitCode = 1;
  } finally {
    await db.destroy();
  }
})();
