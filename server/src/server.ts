import 'dotenv/config';
import app from './app';
import db from './database/connections';
import { migrate, seedDev } from './bootstrap';

const PORT = Number(process.env.PORT) || 3333;

(async () => {
  await migrate();
  await seedDev();
  app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
})().catch(async (err) => {
  console.error('Falha ao iniciar o servidor:', err);
  await db.destroy();
  process.exit(1);
});
