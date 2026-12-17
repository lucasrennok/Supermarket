import { Request, Response } from 'express';
import db from '../database/connections';
import { currentUser } from '../auth';
import { toId } from '../database/search';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

// Confere o tipo pelos primeiros bytes do arquivo (o "content-type" enviado pode mentir).
// SVG fica de fora de propósito: pode carregar script.
function detectMime(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  const gif = buf.subarray(0, 6).toString('ascii');
  if (gif === 'GIF87a' || gif === 'GIF89a') return 'image/gif';
  return null;
}

export default class ImageController {
  // POST /upload (protegido)  body: { data: "data:image/png;base64,..." } ou só o base64
  async upload(request: Request, response: Response) {
    const me = currentUser(request);
    const { data } = request.body ?? {};
    if (typeof data !== 'string' || data.length === 0) {
      return response.status(400).json({ error: 1, message: 'Envie a imagem.' });
    }
    const base64 = data.includes(',') ? data.slice(data.indexOf(',') + 1) : data;
    if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) {
      return response.status(400).json({ error: 1, message: 'Imagem inválida.' });
    }
    const buf = Buffer.from(base64, 'base64');
    if (buf.length > MAX_IMAGE_BYTES) {
      return response.status(413).json({ error: 1, message: 'A imagem pode ter no máximo 2 MB.' });
    }
    const mime = detectMime(buf);
    if (!mime) {
      return response
        .status(400)
        .json({ error: 1, message: 'Formato não aceito. Use JPG, PNG, WebP ou GIF.' });
    }

    const [row] = await db('image')
      .insert({ mime, data: buf, size: buf.length, uploaded_by: me.username })
      .returning('id');
    const id = typeof row === 'object' ? row.id : row;
    await db('history').insert({ username: me.username, action: 'ADD IMAGE ' + id });
    return response.status(201).json({ error: 0, url: `/images/${id}` });
  }

  // GET /images/:id (público: é o que o <img> do catálogo carrega)
  async show(request: Request, response: Response) {
    const id = toId(request.params.id);
    if (id === null) return response.status(404).end();
    const rows = await db('image').select('mime', 'data').where('id', '=', id);
    if (rows.length === 0) return response.status(404).end();
    response.set({
      'Content-Type': rows[0].mime,
      'Cache-Control': 'public, max-age=31536000, immutable', // a imagem de um id nunca muda
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'cross-origin', // o front pode estar em outro domínio
      'Content-Security-Policy': "default-src 'none'",
    });
    return response.send(Buffer.from(rows[0].data));
  }
}
