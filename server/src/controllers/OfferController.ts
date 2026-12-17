import { Request, Response } from 'express';
import db from '../database/connections';
import { whereContains, toId } from '../database/search';
import { currentUser, safeColumn, safeOrder, validColumn } from '../auth';
import { validateOfferField } from '../validation';

const OFFER_COLUMNS = [
  'id',
  'price',
  'quantity',
  'product_id',
  'quantity_type',
  'provider',
  'status',
];
const OFFER_EDITABLE = ['price', 'quantity', 'product_id', 'quantity_type', 'provider', 'status'];

export default class OfferController {
  // GET /getoffer (público)
  async getAllOffersData(request: Request, response: Response) {
    const { columnOrder, order, textSearch, filter, exact } = request.query;
    if (textSearch === undefined || filter === undefined) return response.status(400).send();

    const col = safeColumn(columnOrder, OFFER_COLUMNS, 'id');
    const ord = safeOrder(order);

    if (exact === 'true') {
      const id = toId(textSearch);
      const rows = id === null ? [] : await db('offer').where('offer.id', '=', id);
      return response.status(201).json({ error: 0, pk: 'id', offer: rows });
    }

    let q = db('offer');
    if (filter === 'all') {
      q = q.where((b) => {
        OFFER_COLUMNS.forEach((c) => whereContains(b, 'offer.' + c, textSearch, true));
      });
    } else {
      const fcol = validColumn(filter, OFFER_COLUMNS);
      if (!fcol) return response.status(400).json({ error: 'Filtro inválido.' });
      q = whereContains(q, 'offer.' + fcol, textSearch);
    }

    const rows = await q.orderBy(col, ord);
    return response.status(201).json({ error: 0, pk: 'id', offers: rows });
  }

  // POST /createoffer (protegido) — a oferta fica em nome do usuário logado
  async create(request: Request, response: Response) {
    const me = currentUser(request);
    const { price, quantity, productId, quantityType, status } = request.body;
    if (
      price === undefined ||
      quantity === undefined ||
      productId === undefined ||
      status === undefined ||
      quantityType === undefined
    ) {
      return response.status(400).send();
    }

    if (toId(productId) === null) {
      return response.status(400).json({ error: 1, message: 'Produto inválido.' });
    }
    const values: Record<string, unknown> = {
      price,
      quantity,
      quantity_type: quantityType,
      status,
    };
    for (const field of Object.keys(values)) {
      const problem = validateOfferField(field, values[field]);
      if (problem) return response.status(400).json({ error: 1, message: problem });
    }
    const products = await db('product').where('id', '=', toId(productId));
    if (products.length === 0) return response.status(200).json({ error: 1 });

    const trx = await db.transaction();
    try {
      await trx('offer').insert({
        price: Number(price),
        quantity: Number(quantity),
        product_id: toId(productId),
        provider: me.username,
        quantity_type: quantityType,
        status,
      });
      await trx('history').insert({ username: me.username, action: 'ADD OFFER ' + productId });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // POST /alteroffer (protegido) — admin/dev, ou o próprio provider da oferta
  async alterOffer(request: Request, response: Response) {
    const me = currentUser(request);
    const { valuePk, change, valueChange } = request.body;
    if (valuePk === undefined || change === undefined || valueChange === undefined) {
      return response.status(400).send();
    }
    if (!OFFER_EDITABLE.includes(change)) {
      return response.status(400).json({ error: 'Campo não editável.' });
    }

    const id = toId(valuePk);
    if (id === null) return response.status(400).json({ error: 1, message: 'Id inválido.' });
    const offers = await db('offer').where('id', '=', id);
    if (offers.length === 0) return response.status(200).json({ error: 1 });

    const isOwner = offers[0].provider === me.username;
    if (me.type === 'user' && !isOwner) return response.status(200).json({ error: 2 });
    // Passar a oferta para outra pessoa é só para admin/dev.
    if (change === 'provider' && me.type === 'user') return response.status(200).json({ error: 2 });

    const problem = validateOfferField(change, valueChange);
    if (problem) return response.status(400).json({ error: 1, message: problem });

    if (change === 'product_id') {
      const exists = await db('product').where('id', '=', valueChange);
      if (exists.length === 0) return response.status(200).json({ error: 1 });
    } else if (change === 'provider') {
      const exists = await db('user').where('username', '=', valueChange);
      if (exists.length === 0) return response.status(200).json({ error: 1 });
    }

    const trx = await db.transaction();
    try {
      await trx('offer')
        .where('id', '=', id)
        .update({ [change]: valueChange });
      await trx('history').insert({
        username: me.username,
        action: 'CHANGE OFFER=' + valuePk + '/' + change + ' TO ' + valueChange,
      });
      await trx.commit();
      return response.status(201).json({ error: 0 });
    } catch {
      await trx.rollback();
      return response.status(200).json({ error: 1 });
    }
  }

  // DELETE /deleteoffer (protegido) — admin/dev, ou o próprio provider
  async deleteOffer(request: Request, response: Response) {
    const me = currentUser(request);
    const { pktodel } = request.query;
    const id = toId(pktodel);
    if (id === null) return response.status(400).json({ error: 1, message: 'Id inválido.' });

    const offers = await db('offer').where('id', '=', id);
    if (offers.length === 0) return response.status(200).json({ error: 1 });

    const isOwner = offers[0].provider === me.username;
    if (me.type === 'user' && !isOwner) return response.status(200).json({ error: 2 });

    await db('offer').where('id', '=', id).del();
    await db('history').insert({ username: me.username, action: 'DEL OFFER ' + pktodel });

    return response.status(201).json({ error: 0 });
  }
}
