import { Knex } from 'knex';

/**
 * Busca "contém" portável entre SQLite e PostgreSQL.
 *
 * - Converte a coluna para texto antes de comparar: o PostgreSQL não aceita
 *   LIKE em colunas numéricas (erro "operator does not exist: integer ~~").
 * - Compara em minúsculas: o LIKE do PostgreSQL diferencia maiúsculas e o do
 *   SQLite não; assim o comportamento é o mesmo nos dois bancos.
 * - A coluna entra como identificador (??), nunca concatenada no SQL.
 */
export function whereContains<T extends Knex.QueryBuilder>(
  builder: T,
  column: string,
  term: unknown,
  or = false,
): T {
  const pattern = '%' + String(term).toLowerCase() + '%';
  const sql = 'LOWER(CAST(?? AS TEXT)) LIKE ?';
  return (
    or ? builder.orWhereRaw(sql, [column, pattern]) : builder.whereRaw(sql, [column, pattern])
  ) as T;
}

/** Converte para id inteiro positivo, ou null se o valor não for um id válido. */
export function toId(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}
