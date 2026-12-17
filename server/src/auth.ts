import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import db from './database/connections';

// Em produção, subir sem segredo deixaria qualquer um forjar tokens com o valor padrão.
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('Defina JWT_SECRET para rodar em produção.');
}
const JWT_SECRET = process.env.JWT_SECRET || 'troque-este-segredo-no-.env';
const JWT_EXPIRES = '8h';

export interface AuthUser {
  username: string;
  type: string;
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ username: user.username, type: user.type }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES,
  });
}

// Lê o usuário autenticado a partir do header Authorization: Bearer <token>.
// Recarrega o 'type' do banco para refletir o estado atual.
export async function getUserFromRequest(request: Request): Promise<AuthUser | null> {
  const header = request.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { username: string };
    const users = await db('user').where('username', '=', payload.username);
    if (users.length === 0) return null;
    return { username: users[0].username, type: users[0].type };
  } catch {
    return null;
  }
}

// Middleware que exige um token válido.
export async function authMiddleware(request: Request, response: Response, next: NextFunction) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return response.status(401).json({ error: 'Não autenticado.' });
  }
  (request as any).user = user;
  next();
}

export function currentUser(request: Request): AuthUser {
  return (request as any).user;
}

// ---- Proteção contra injeção por identificador (nome de coluna / ordem) ----

export function safeColumn(value: any, allowed: string[], fallback: string): string {
  return typeof value === 'string' && allowed.includes(value) ? value : fallback;
}

export function safeOrder(value: any): 'asc' | 'desc' {
  return value === 'desc' ? 'desc' : 'asc';
}

// Valida um nome de coluna de filtro; retorna null se inválido.
export function validColumn(value: any, allowed: string[]): string | null {
  return typeof value === 'string' && allowed.includes(value) ? value : null;
}
