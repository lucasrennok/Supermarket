import { Request, Response } from 'express';
import db from '../database/connections';
import { whereContains, toId } from '../database/search';
import { validateText } from '../validation';
import { currentUser, safeColumn, safeOrder, validColumn } from '../auth';

const PRODUCT_COLUMNS = ['id', 'name', 'description', 'image_url', 'category'];
const PRODUCT_EDITABLE = ['name', 'description', 'image_url', 'category'];

export default class ProductController {
  // GET /getproduct (protegido)
  async getAllProductsData(request: Request, response: Response) {
    const { columnOrder, order, textSearch, filter, exact } = request.query;
    if (textSearch === undefined || filter === undefined) return response.status(400).send();

    const col = safeColumn(columnOrder, PRODUCT_COLUMNS, 'id');
    const ord = safeOrder(order);

    if (exact === 'true') {
      const id = toId(textSearch);
      const rows = id === null ? [] : await db('product').where('product.id', '=', id);
      return response.status(201).json({ error: 0, pk: 'id', product: rows });
    }

    let q = db('product');
    if (filter === 'all') {
      q = q.where((b) => {
        PRODUCT_COLUMNS.forEach((c) => whereContains(b, 'product.' + c, textSearch, true));
      });
    } else {
      const fcol = validColumn(filter, PRODUCT_COLUMNS);
      if (!fcol) return response.status(400).json({ error: 'Filtro inválido.' });
      q = whereContains(q, 'product.' + fcol, textSearch);
    }

    const rows = await q.orderBy(col, ord);
    return response.status(201).json({ error: 0, pk: 'id', products: rows });
  }

  // POST /createproduct (protegido, admin/dev)
  async create(request: Request, response: Response) {
    const me = currentUser(request);
    const { name, description, image_url, category } = request.body;
    if (name === undefined || category === undefined) {
      return response.status(400).send();
    }
    if (me.type !== 'admin' && me.type !== 'dev') return response.status(200).json({ error: 2 });
    // Descrição e imagem são opcionais.
    const problem = validateText(name, 'o nome');
    if (problem) return response.status(400).json({ error: 1, message: problem });

    const categories = await db('category').where('name', '=', category);
    if (categories.length === 0) return response.status(200).json({ error: 1 });

    const trx = await db.transaction();
    try {
      await trx('product').insert({
        name,
        description: String(description ?? '').trim(),
        image_url: String(image_url ?? '').trim(),
        category,
      });
      await trx('history').insert({ username: me.username, action: 'ADD PRODUCT ' + name });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // POST /alterproduct (protegido, admin/dev)
  async alterProduct(request: Request, response: Response) {
    const me = currentUser(request);
    const { valuePk, change, valueChange } = request.body;
    if (valuePk === undefined || change === undefined || valueChange === undefined) {
      return response.status(400).send();
    }
    const id = toId(valuePk);
    if (id === null) return response.status(400).json({ error: 1, message: 'Id inválido.' });
    if (!PRODUCT_EDITABLE.includes(change)) {
      return response.status(400).json({ error: 'Campo não editável.' });
    }
    if (me.type === 'user') return response.status(200).json({ error: 2 });
    // Só o nome e a categoria não podem ficar vazios.
    const problem =
      change === 'name' || change === 'category' ? validateText(valueChange, 'um valor') : null;
    if (problem) return response.status(400).json({ error: 1, message: problem });

    if (change === 'category') {
      const exists = await db('category').where('name', '=', valueChange);
      if (exists.length === 0) return response.status(200).json({ error: 1 });
    }

    const trx = await db.transaction();
    try {
      await trx('product')
        .where('id', '=', id)
        .update({ [change]: valueChange });
      await trx('history').insert({
        username: me.username,
        action:
          change !== 'image_url' && change !== 'description'
            ? 'CHANGE PRODUCT=' + valuePk + '/' + change + ' TO ' + valueChange
            : 'CHANGE PRODUCT=' + valuePk + '/' + change,
      });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // DELETE /deleteproduct (protegido, admin/dev)
  async deleteProduct(request: Request, response: Response) {
    const me = currentUser(request);
    const { pktodel } = request.query;
    const id = toId(pktodel);
    if (id === null) return response.status(400).json({ error: 1, message: 'Id inválido.' });
    if (me.type !== 'admin' && me.type !== 'dev') return response.status(200).json({ error: 2 });

    const target = await db('product').where('id', '=', id);
    if (target.length === 0) return response.status(200).json({ error: 1 });

    await db.transaction(async (trx) => {
      await trx('offer').where('product_id', '=', id).del();
      await trx('product').where('id', '=', id).del();
      await trx('history').insert({ username: me.username, action: 'DEL PRODUCT ' + pktodel });
    });

    return response.status(201).json({ error: 0 });
  }
}
