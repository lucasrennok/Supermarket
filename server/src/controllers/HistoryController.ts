import { Request, Response } from 'express';
import db from '../database/connections';
import { currentUser, safeColumn, safeOrder, validColumn } from '../auth';

const HISTORY_COLUMNS = ['id', 'created_at', 'username', 'action'];

export default class HistoryController {
  // GET /gethistory (protegido, apenas dev)
  async getHistory(request: Request, response: Response) {
    const me = currentUser(request);
    if (me.type !== 'dev') return response.status(200).json({ error: 2 });

    const { columnOrder, order, textSearch, filter } = request.query;
    if (textSearch === undefined || filter === undefined) return response.status(400).send();

    const col = safeColumn(columnOrder, HISTORY_COLUMNS, 'id');
    const ord = safeOrder(order);

    let q = db('history');
    if (filter === 'all') {
      q = q.where((b) => {
        HISTORY_COLUMNS.forEach((c) => b.orWhere(c, 'like', '%' + textSearch + '%'));
      });
    } else {
      const fcol = validColumn(filter, HISTORY_COLUMNS);
      if (!fcol) return response.status(400).json({ error: 'Filtro inválido.' });
      q = q.where(fcol, 'like', '%' + textSearch + '%');
    }

    const rows = await q.orderBy(col, ord);
    return response.status(201).json({ error: 0, pk: 'id', history: rows });
  }
}
