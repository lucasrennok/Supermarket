import { Request, Response } from 'express';
import db from '../database/connections';
import { whereContains } from '../database/search';
import bcrypt from 'bcryptjs';
import {
  signToken,
  currentUser,
  getUserFromRequest,
  safeColumn,
  safeOrder,
  validColumn,
} from '../auth';
import { validateUserField } from '../validation';

const USER_COLUMNS = ['username', 'name', 'email', 'phone', 'type', 'image_url'];
const USER_SELECT = USER_COLUMNS.map((c) => 'user.' + c);
// Colunas que podem ser alteradas (type tratado à parte: só dev).
// O username é a chave do usuário e vai no token: trocar derrubaria a sessão, então não é editável.
const USER_EDITABLE = ['name', 'email', 'phone', 'password', 'image_url'];

export default class UserController {
  // POST /login  body: { user, password }
  async login(request: Request, response: Response) {
    const { user, password } = request.body;
    if (user === undefined || password === undefined) {
      return response.status(400).json({ error: 'Dados incompletos.' });
    }

    const users = await db('user').where('username', '=', user);
    if (users.length === 0 || !bcrypt.compareSync(String(password), users[0].password)) {
      return response.status(401).json({ error: 'Usuário ou senha inválidos.' });
    }

    const safe = { ...users[0] };
    delete safe.password;
    const token = signToken({ username: users[0].username, type: users[0].type });
    return response.status(200).json({ error: 0, token, pk: 'username', user: safe });
  }

  // POST /register — público para type='user'; admin/dev exige token de dev.
  async register(request: Request, response: Response) {
    const { name, email, username, password, phone, type, image_url } = request.body;

    // image_url é opcional
    if ([name, email, username, password, phone, type].some((v) => v === undefined)) {
      return response.status(400).json({ error: 'Dados incompletos.' });
    }
    const values: Record<string, unknown> = {
      name,
      email,
      username,
      password,
      phone,
      type,
    };
    for (const field of Object.keys(values)) {
      const problem = validateUserField(field, values[field]);
      if (problem) return response.status(400).json({ error: problem });
    }

    if (type !== 'user') {
      const actor = await getUserFromRequest(request);
      if (!actor || actor.type !== 'dev') {
        return response.status(403).json({ error: 2 });
      }
    }

    const hash = bcrypt.hashSync(String(password), 10);
    const trx = await db.transaction();
    try {
      await trx('user').insert({
        username,
        name,
        email,
        password: hash,
        phone,
        type,
        image_url: String(image_url ?? '').trim(),
      });
      await trx('history').insert({ username: 'System', action: 'ADD USER ' + username });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      const [emailN, phoneN, usernameN] = await Promise.all([
        db('user').count('email as c').where('email', '=', email),
        db('user').count('phone as c').where('phone', '=', phone),
        db('user').count('username as c').where('username', '=', username),
      ]);
      return response.status(200).json({
        error: 1,
        email: emailN[0].c,
        phone: phoneN[0].c,
        username: usernameN[0].c,
      });
    }
  }

  // GET /getuser (protegido)
  async getAllUsersData(request: Request, response: Response) {
    const me = currentUser(request);
    const { columnOrder, order, textSearch, filter, exact } = request.query;
    if (textSearch === undefined || filter === undefined) {
      return response.status(400).send();
    }

    const col = safeColumn(columnOrder, USER_COLUMNS, 'username');
    const ord = safeOrder(order);

    // usuário comum só enxerga o próprio registro
    if (me.type === 'user') {
      const rows = await db('user').select(USER_SELECT).where('user.username', '=', me.username);
      return response.status(201).json({ error: 0, pk: 'username', users: rows });
    }

    if (exact === 'true') {
      const rows = await db('user')
        .select(USER_SELECT)
        .where('user.username', '=', String(textSearch));
      return response.status(201).json({ error: 0, pk: 'username', users: rows });
    }

    let q = db('user').select(USER_SELECT);
    // admin gerencia apenas usuários comuns (e vê o próprio cadastro, para editar o perfil)
    if (me.type === 'admin') {
      q = q.where((b) =>
        b.where('user.type', '=', 'user').orWhere('user.username', '=', me.username),
      );
    }

    if (filter === 'all') {
      q = q.where((builder) => {
        USER_COLUMNS.forEach((c) => whereContains(builder, 'user.' + c, textSearch, true));
      });
    } else {
      const fcol = validColumn(filter, USER_COLUMNS);
      if (!fcol) return response.status(400).json({ error: 'Filtro inválido.' });
      q = whereContains(q, 'user.' + fcol, textSearch);
    }

    const rows = await q.orderBy(col, ord);
    return response.status(201).json({ error: 0, pk: 'username', users: rows });
  }

  // POST /alteruser (protegido)
  async alterUser(request: Request, response: Response) {
    const me = currentUser(request);
    const { valuePk, change, valueChange } = request.body;
    if (valuePk === undefined || change === undefined || valueChange === undefined) {
      return response.status(400).send();
    }

    const changingType = change === 'type';
    if (!USER_EDITABLE.includes(change) && !changingType) {
      return response.status(400).json({ error: 'Campo não editável.' });
    }
    if (changingType && me.type !== 'dev') {
      return response.status(200).json({ error: 2 });
    }
    // Um dev não muda o próprio tipo: evita ficar sem nenhum dev no sistema.
    if (changingType && valuePk === me.username) {
      return response
        .status(200)
        .json({ error: 2, message: 'Você não pode mudar o próprio tipo.' });
    }
    const problem = validateUserField(change, valueChange);
    if (problem) return response.status(400).json({ error: problem });

    const targets = await db('user').where('username', '=', valuePk);
    if (targets.length === 0) return response.status(200).json({ error: 1 });
    const target = targets[0];

    // permissões
    if (me.type === 'user' && me.username !== valuePk) {
      return response.status(200).json({ error: 2 });
    }
    if (me.type === 'admin' && target.type !== 'user' && target.username !== me.username) {
      return response.status(200).json({ error: 2 });
    }

    const trx = await db.transaction();
    try {
      const newValue =
        change === 'password' ? bcrypt.hashSync(String(valueChange), 10) : valueChange;
      await trx('user')
        .where('username', '=', valuePk)
        .update({ [change]: newValue });
      await trx('history').insert({
        username: me.username,
        action:
          change === 'password'
            ? 'CHANGE USER/password'
            : 'CHANGE USER/' + change + ' TO ' + valueChange,
      });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // DELETE /deleteuser (protegido)
  async deleteUser(request: Request, response: Response) {
    const me = currentUser(request);
    const { pktodel } = request.query;
    if (pktodel === undefined) return response.status(400).send();
    if (me.type === 'user') return response.status(200).json({ error: 2 });
    if (String(pktodel) === me.username) {
      return response
        .status(200)
        .json({ error: 2, message: 'Você não pode excluir a própria conta.' });
    }

    const targets = await db('user').where('username', '=', String(pktodel));
    if (targets.length === 0) return response.status(200).json({ error: 1 });
    if (me.type === 'admin' && targets[0].type !== 'user') {
      return response.status(200).json({ error: 2 });
    }

    await db.transaction(async (trx) => {
      await trx('offer').where('provider', '=', String(pktodel)).del();
      await trx('user').where('username', '=', String(pktodel)).del();
      await trx('history').insert({ username: me.username, action: 'DEL USER ' + pktodel });
    });
    return response.status(201).json({ error: 0 });
  }
}
