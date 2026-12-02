import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import db from './database/connections';

// Compatibilidade: versões antigas gravavam o nome da migration com a
// extensão (.ts/.js). Remove a extensão para casar com o formato atual.
export async function normalizeMigrationNames() {
  if (!(await db.schema.hasTable('knex_migrations'))) return;
  for (const ext of ['.ts', '.js']) {
    await db('knex_migrations')
      .where('name', 'like', '%' + ext)
      .update({ name: db.raw('substr(name, 1, length(name) - 3)') });
  }
}

// Aplica as migrations pendentes.
export async function migrate() {
  await normalizeMigrationNames();
  await db.migrate.latest();
}

// Cria um usuário 'dev' inicial se ainda não existir nenhum.
// A senha vem do .env (DEV_PASSWORD); sem ela, uma é gerada e exibida uma vez.
export async function seedDev() {
  const devs = await db('user').where('type', '=', 'dev');
  if (devs.length > 0) return;

  const username = process.env.DEV_USERNAME || 'developer';
  let password = process.env.DEV_PASSWORD || '';
  let generated = false;
  if (!password) {
    password = crypto.randomBytes(9).toString('base64url');
    generated = true;
  }

  try {
    await db('user').insert({
      username,
      name: 'Developer',
      email: 'dev@localhost',
      password: bcrypt.hashSync(password, 10),
      phone: '00000000',
      type: 'dev',
      image_url: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
    });
    await db('history').insert({ username: 'System', action: 'ADD USER ' + username });
    if (generated) {
      console.log('\n==============================================');
      console.log(`  Usuário dev criado: ${username}`);
      console.log(`  Senha (gerada): ${password}`);
      console.log('  Defina DEV_PASSWORD no .env para fixar a senha.');
      console.log('==============================================\n');
    }
  } catch (err) {
    console.error('Não foi possível criar o usuário dev:', err);
  }
}
