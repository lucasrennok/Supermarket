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
