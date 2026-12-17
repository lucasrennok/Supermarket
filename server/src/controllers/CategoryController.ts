import { Request, Response } from 'express';
import db from '../database/connections';
import { whereContains } from '../database/search';
import { validateText } from '../validation';
import { currentUser, safeColumn, safeOrder, validColumn } from '../auth';

const CATEGORY_COLUMNS = ['name', 'description'];

export default class CategoryController {
  // GET /getallcategory (público)
  async get(request: Request, response: Response) {
    const categories = await db('category');
    return response.status(201).json({ error: 0, pk: 'name', category: categories });
  }

  // GET /getcategory (público)
  async getAllCategoriesData(request: Request, response: Response) {
    const { columnOrder, order, textSearch, filter, exact } = request.query;
    if (textSearch === undefined || filter === undefined) return response.status(400).send();

    const col = safeColumn(columnOrder, CATEGORY_COLUMNS, 'name');
    const ord = safeOrder(order);

    if (exact === 'true') {
      const rows = await db('category').where('category.name', '=', String(textSearch));
      return response.status(201).json({ error: 0, pk: 'name', category: rows });
    }

    let q = db('category');
    if (filter === 'all') {
      q = q.where((b) => {
        CATEGORY_COLUMNS.forEach((c) => whereContains(b, 'category.' + c, textSearch, true));
      });
    } else {
      const fcol = validColumn(filter, CATEGORY_COLUMNS);
      if (!fcol) return response.status(400).json({ error: 'Filtro inválido.' });
      q = whereContains(q, 'category.' + fcol, textSearch);
    }

    const rows = await q.orderBy(col, ord);
    return response.status(201).json({ error: 0, pk: 'name', categories: rows });
  }

  // POST /createcategory (protegido, admin/dev)
  async create(request: Request, response: Response) {
    const me = currentUser(request);
    const { name, description } = request.body;
    if (name === undefined) return response.status(400).send();
    if (me.type === 'user') return response.status(200).json({ error: 2 });
    const problem = validateText(name, 'o nome'); // descrição é opcional
    if (problem) return response.status(400).json({ error: 1, message: problem });

    const trx = await db.transaction();
    try {
      await trx('category').insert({ name, description: String(description ?? '').trim() });
      await trx('history').insert({ username: me.username, action: 'ADD CATEGORY ' + name });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // POST /altercategory (protegido, admin/dev)
  async alterCategory(request: Request, response: Response) {
    const me = currentUser(request);
    const { valuePk, change, valueChange } = request.body;
    if (valuePk === undefined || change === undefined || valueChange === undefined) {
      return response.status(400).send();
    }
    if (!CATEGORY_COLUMNS.includes(change)) {
      return response.status(400).json({ error: 'Campo não editável.' });
    }
    if (me.type === 'user') return response.status(200).json({ error: 2 });
    const problem = change === 'name' ? validateText(valueChange, 'o nome') : null;
    if (problem) return response.status(400).json({ error: 1, message: problem });

    const trx = await db.transaction();
    try {
      await trx('category')
        .where('name', '=', valuePk)
        .update({ [change]: valueChange });
      if (change === 'name') {
        await trx('product').where('category', '=', valuePk).update({ category: valueChange });
      }
      await trx('history').insert({
        username: me.username,
        action:
          change !== 'description'
            ? 'CHANGE CATEGORY=' + valuePk + '/' + change + ' TO ' + valueChange
            : 'CHANGE CATEGORY=' + valuePk + '/' + change,
      });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // DELETE /deletecategory (protegido, admin/dev)
  async deleteCategory(request: Request, response: Response) {
    const me = currentUser(request);
    const { pktodel } = request.query;
    if (pktodel === undefined) return response.status(400).send();
    if (me.type === 'user') return response.status(200).json({ error: 2 });

    const target = await db('category').where('name', '=', String(pktodel));
    if (target.length === 0) return response.status(200).json({ error: 1 });

    await db.transaction(async (trx) => {
      const products = await trx('product').where('category', '=', String(pktodel));
      for (const product of products) {
        await trx('offer').where('product_id', '=', product.id).del();
      }
      await trx('product').where('category', '=', String(pktodel)).del();
      await trx('category').where('name', '=', String(pktodel)).del();
      await trx('history').insert({ username: me.username, action: 'DEL CATEGORY ' + pktodel });
    });

    return response.status(201).json({ error: 0 });
  }
}
