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

describe('validação de dados e permissões', () => {
  let dev: Record<string, string>;
  let maria: Record<string, string>;
  let pedro: Record<string, string>;
  let offerId: number;

  beforeAll(async () => {
    dev = { Authorization: `Bearer ${await login('dev', 'devpass123')}` };
    for (const [username, phone] of [
      ['maria123', '11988887777'],
      ['pedro123', '11977776666'],
    ]) {
      await request(app)
        .post('/register')
        .send({
          name: username,
          email: `${username}@teste.com`,
          username,
          password: 'senha123',
          phone,
          type: 'user',
          image_url: 'http://x/y.png',
        });
    }
    maria = { Authorization: `Bearer ${await login('maria123', 'senha123')}` };
    pedro = { Authorization: `Bearer ${await login('pedro123', 'senha123')}` };
    await request(app).post('/createcategory').set(dev).send({ name: 'Bebidas', description: 'x' });
    await request(app)
      .post('/createproduct')
      .set(dev)
      .send({ name: 'Suco', description: 'uva', image_url: 'http://x/s.png', category: 'Bebidas' });
    const products = await request(app)
      .get('/getproduct')
      .set(dev)
      .query({ filter: 'name', textSearch: 'Suco' });
    const productId = products.body.products[0].id;
    await request(app)
      .post('/createoffer')
      .set(maria)
      .send({ price: 7.5, quantity: 3, productId, quantityType: 'un', status: 'ativa' });
    const offers = await request(app)
      .get('/getoffer')
      .query({ filter: 'provider', textSearch: 'maria123' });
    offerId = offers.body.offers[0].id;
  });

  it('recusa oferta com preço, quantidade ou status inválidos', async () => {
    for (const body of [
      { price: -1, quantity: 1, status: 'ativa' },
      { price: 'abc', quantity: 1, status: 'ativa' },
      { price: 1, quantity: 0, status: 'ativa' },
      { price: 1, quantity: 1.5, status: 'ativa' },
      { price: 1, quantity: 1, status: 'qualquer' },
    ]) {
      const res = await request(app)
        .post('/createoffer')
        .set(maria)
        .send({ ...body, productId: 1, quantityType: 'un' });
      expect(res.status).toBe(400);
    }
  });

  it('recusa alterar a oferta para preço negativo', async () => {
    const res = await request(app)
      .post('/alteroffer')
      .set(maria)
      .send({ valuePk: offerId, change: 'price', valueChange: '-10' });
    expect(res.status).toBe(400);
  });

  it('usuário comum não passa a própria oferta para outra pessoa', async () => {
    const res = await request(app)
      .post('/alteroffer')
      .set(maria)
      .send({ valuePk: offerId, change: 'provider', valueChange: 'pedro123' });
    expect(res.body.error).toBe(2);
  });

  it('usuário comum não altera oferta de outra pessoa', async () => {
    const res = await request(app)
      .post('/alteroffer')
      .set(pedro)
      .send({ valuePk: offerId, change: 'price', valueChange: '1' });
    expect(res.body.error).toBe(2);
  });

  it('valida e-mail e senha ao alterar usuário', async () => {
    for (const [change, valueChange] of [
      ['email', ''],
      ['email', 'sem-arroba'],
      ['password', '123'],
      ['phone', '12'],
    ]) {
      const res = await request(app)
        .post('/alteruser')
        .set(maria)
        .send({ valuePk: 'maria123', change, valueChange });
      expect(res.status).toBe(400);
    }
  });

  it('troca a própria senha e entra com a nova', async () => {
    const res = await request(app)
      .post('/alteruser')
      .set(pedro)
      .send({ valuePk: 'pedro123', change: 'password', valueChange: 'novaSenha9' });
    expect(res.body.error).toBe(0);
    expect(await login('pedro123', 'novaSenha9')).toBeDefined();
  });

  it('username não é editável (é a chave da sessão)', async () => {
    const res = await request(app)
      .post('/alteruser')
      .set(maria)
      .send({ valuePk: 'maria123', change: 'username', valueChange: 'maria999' });
    expect(res.status).toBe(400);
  });

  it('dev não muda o próprio tipo nem exclui a própria conta', async () => {
    const tipo = await request(app)
      .post('/alteruser')
      .set(dev)
      .send({ valuePk: 'dev', change: 'type', valueChange: 'user' });
    expect(tipo.body.error).toBe(2);
    const del = await request(app).delete('/deleteuser').set(dev).query({ pktodel: 'dev' });
    expect(del.body.error).toBe(2);
  });

  it('não cria categoria nem produto sem nome', async () => {
    const cat = await request(app)
      .post('/createcategory')
      .set(dev)
      .send({ name: '  ', description: 'x' });
    expect(cat.status).toBe(400);
    const prod = await request(app)
      .post('/createproduct')
      .set(dev)
      .send({ name: '  ', description: 'x', image_url: 'x', category: 'Bebidas' });
    expect(prod.status).toBe(400);
  });
});

describe('campos opcionais e upload de imagens', () => {
  let dev: Record<string, string>;
  // PNG de 1x1 pixel
  const PNG =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  beforeAll(async () => {
    dev = { Authorization: `Bearer ${await login('dev', 'devpass123')}` };
  });

  it('cria categoria e produto sem descrição e sem imagem', async () => {
    const cat = await request(app).post('/createcategory').set(dev).send({ name: 'Limpeza' });
    expect(cat.body.error).toBe(0);
    const prod = await request(app)
      .post('/createproduct')
      .set(dev)
      .send({ name: 'Sabão', category: 'Limpeza' });
    expect(prod.body.error).toBe(0);
    const lista = await request(app)
      .get('/getproduct')
      .set(dev)
      .query({ filter: 'name', textSearch: 'Sabão' });
    expect(lista.body.products[0]).toMatchObject({ description: '', image_url: '' });
  });

  it('apaga a descrição de um produto, mas não o nome', async () => {
    const lista = await request(app)
      .get('/getproduct')
      .set(dev)
      .query({ filter: 'name', textSearch: 'Sabão' });
    const id = lista.body.products[0].id;
    const desc = await request(app)
      .post('/alterproduct')
      .set(dev)
      .send({ valuePk: id, change: 'description', valueChange: '' });
    expect(desc.body.error).toBe(0);
    const nome = await request(app)
      .post('/alterproduct')
      .set(dev)
      .send({ valuePk: id, change: 'name', valueChange: '' });
    expect(nome.status).toBe(400);
  });

  it('cadastra usuário sem foto', async () => {
    const res = await request(app).post('/register').send({
      name: 'Sem Foto',
      email: 'semfoto@teste.com',
      username: 'semfoto1',
      password: 'senha123',
      phone: '11966665555',
      type: 'user',
    });
    expect(res.body.error).toBe(0);
  });

  it('envia uma imagem e ela fica disponível publicamente', async () => {
    const up = await request(app)
      .post('/upload')
      .set(dev)
      .send({ data: `data:image/png;base64,${PNG}` });
    expect(up.status).toBe(201);
    expect(up.body.url).toMatch(/^\/images\/\d+$/);
    const img = await request(app).get(up.body.url);
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/png');
    expect(img.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.from(img.body).equals(Buffer.from(PNG, 'base64'))).toBe(true);
  });

  it('upload exige login', async () => {
    const res = await request(app).post('/upload').send({ data: PNG });
    expect(res.status).toBe(401);
  });

  it('recusa SVG, arquivo que não é imagem e imagem acima de 2 MB', async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    );
    for (const data of [
      svg.toString('base64'),
      Buffer.from('não sou uma imagem de verdade').toString('base64'),
    ]) {
      const res = await request(app).post('/upload').set(dev).send({ data });
      expect(res.status).toBe(400);
    }
    const grande = Buffer.concat([Buffer.from(PNG, 'base64'), Buffer.alloc(2 * 1024 * 1024)]);
    const res = await request(app)
      .post('/upload')
      .set(dev)
      .send({ data: grande.toString('base64') });
    expect(res.status).toBe(413);
  });

  it('imagem inexistente retorna 404', async () => {
    expect((await request(app).get('/images/999999')).status).toBe(404);
    expect((await request(app).get('/images/abc')).status).toBe(404);
  });
});
