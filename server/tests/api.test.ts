import request from 'supertest';
import app from '../src/app';
import db from '../src/database/connections';
import { migrate, seedDev } from '../src/bootstrap';

async function login(user: string, password: string): Promise<string> {
  const res = await request(app).post('/login').send({ user, password });
  return res.body.token;
}

beforeAll(async () => {
  await migrate();
  // No PostgreSQL o banco persiste entre execuções: começa sempre do zero.
  if (process.env.DB_CLIENT === 'pg') {
    await db.migrate.rollback(undefined, true);
    await migrate();
  }
  await seedDev();
});

afterAll(async () => {
  await db.destroy();
});

describe('autenticação', () => {
  it('login do dev retorna token', async () => {
    const res = await request(app).post('/login').send({ user: 'dev', password: 'devpass123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('senha errada retorna 401', async () => {
    const res = await request(app).post('/login').send({ user: 'dev', password: 'errada' });
    expect(res.status).toBe(401);
  });

  it('rota protegida sem token retorna 401', async () => {
    const res = await request(app).post('/createcategory').send({ name: 'X', description: 'y' });
    expect(res.status).toBe(401);
  });
});

describe('RBAC e segurança', () => {
  let devToken: string;
  let userToken: string;

  beforeAll(async () => {
    devToken = await login('dev', 'devpass123');
    await request(app).post('/register').send({
      name: 'Joao',
      email: 'joao@teste.com',
      username: 'joao123',
      password: 'senha123',
      phone: '11999998888',
      type: 'user',
      image_url: 'http://x/y.png',
    });
    userToken = await login('joao123', 'senha123');
  });

  it('dev cria categoria', async () => {
    const res = await request(app)
      .post('/createcategory')
      .set('Authorization', `Bearer ${devToken}`)
      .send({ name: 'Bebidas', description: 'Água, sucos' });
    expect(res.body.error).toBe(0);
  });

  it('usuário comum não cria categoria', async () => {
    const res = await request(app)
      .post('/createcategory')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Outra', description: 'x' });
    expect(res.body.error).toBe(2);
  });

  it('bloqueia escalada de privilégio (user -> dev)', async () => {
    const res = await request(app)
      .post('/alteruser')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ valuePk: 'joao123', change: 'type', valueChange: 'dev' });
    expect(res.body.error).toBe(2);
  });

  it('rejeita injeção por nome de coluna (400)', async () => {
    const res = await request(app).get('/getcategory').query({
      filter: 'name); DROP TABLE user;--',
      textSearch: 'a',
      order: 'asc',
      columnOrder: 'name',
    });
    expect(res.status).toBe(400);
  });

  it('catálogo de categorias é público', async () => {
    const res = await request(app)
      .get('/getcategory')
      .query({ filter: 'all', textSearch: '', order: 'asc', columnOrder: 'name' });
    expect(res.status).toBe(201);
    expect(res.body.error).toBe(0);
  });

  it('histórico só é acessível por dev', async () => {
    const res = await request(app)
      .get('/gethistory')
      .set('Authorization', `Bearer ${userToken}`)
      .query({ filter: 'all', textSearch: '', order: 'desc', columnOrder: 'id' });
    expect(res.body.error).toBe(2);
  });

  it('health check é público e responde ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('busca (portável SQLite/PostgreSQL)', () => {
  let devToken: string;
  const q = { filter: 'all', textSearch: '', order: 'asc', columnOrder: 'id' };

  beforeAll(async () => {
    devToken = await login('dev', 'devpass123');
    const auth = { Authorization: `Bearer ${devToken}` };
    await request(app)
      .post('/createcategory')
      .set(auth)
      .send({ name: 'Hortifruti', description: 'Frutas' });
    await request(app).post('/createproduct').set(auth).send({
      name: 'Maçã Gala',
      description: 'Fresca',
      image_url: 'http://x/y.png',
      category: 'Hortifruti',
    });
    await request(app)
      .post('/createoffer')
      .set(auth)
      .send({ price: 8.99, quantity: 1, productId: 1, quantityType: 'kg', status: 'ativa' });
  });

  it('busca em todas as colunas inclui colunas numéricas sem erro', async () => {
    const res = await request(app)
      .get('/getoffer')
      .query({ ...q, textSearch: '8.99' });
    expect(res.status).toBe(201);
    expect(res.body.offers.length).toBe(1);
  });

  it('busca não diferencia maiúsculas de minúsculas', async () => {
    const res = await request(app)
      .get('/getcategory')
      .query({ ...q, columnOrder: 'name', textSearch: 'HORTI' });
    expect(res.body.categories.map((c: any) => c.name)).toContain('Hortifruti');
  });

  it('busca em todas as colunas funciona em produtos, usuários e histórico', async () => {
    const auth = { Authorization: `Bearer ${devToken}` };
    for (const [path, key] of [
      ['/getproduct', 'products'],
      ['/getuser', 'users'],
      ['/gethistory', 'history'],
    ]) {
      const res = await request(app)
        .get(path)
        .set(auth)
        .query({ ...q, textSearch: 'a' });
      expect(res.status).toBe(201);
      expect(Array.isArray(res.body[key])).toBe(true);
    }
  });

  it('busca exata por id inválido retorna lista vazia', async () => {
    const res = await request(app)
      .get('/getoffer')
      .query({ ...q, exact: 'true', textSearch: 'abc' });
    expect(res.status).toBe(201);
    expect(res.body.offer).toEqual([]);
  });
});

describe('validação de ids', () => {
  let auth: Record<string, string>;
  beforeAll(async () => {
    auth = { Authorization: `Bearer ${await login('dev', 'devpass123')}` };
  });

  it('id inválido em exclusões retorna 400', async () => {
    for (const path of ['/deleteoffer', '/deleteproduct']) {
      const res = await request(app).delete(path).set(auth).query({ pktodel: 'abc' });
      expect(res.status).toBe(400);
    }
  });

  it('id inválido em alterações retorna 400', async () => {
    for (const path of ['/alteroffer', '/alterproduct']) {
      const res = await request(app)
        .post(path)
        .set(auth)
        .send({ valuePk: 'abc', change: 'status', valueChange: 'x' });
      expect(res.status).toBe(400);
    }
  });

  it('oferta com produto inválido retorna 400', async () => {
    const res = await request(app)
      .post('/createoffer')
      .set(auth)
      .send({ price: 1, quantity: 1, productId: 'abc', quantityType: 'un', status: 'ativa' });
    expect(res.status).toBe(400);
  });
});
