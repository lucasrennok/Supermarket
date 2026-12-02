import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import routes from './routes';

// App Express isolado do listen() — assim os testes podem importá-lo direto.
const app = express();
app.use(cors());
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(express.json({ limit: '20mb' }));

// Rotas públicas de verificação (health check / raiz) — úteis para
// load balancers, monitoramento e para o scan DAST ter um ponto inicial.
app.get('/', (_request, response) => {
  response.json({ name: 'Mercado API', status: 'ok' });
});
app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use(routes);

// Tratador de erros: registra o erro no servidor e devolve uma resposta
// genérica (sem detalhes internos como SQL ou stack trace para o cliente).
app.use((err: unknown, _request: Request, response: Response, _next: NextFunction) => {
  console.error(err);
  if (response.headersSent) return;
  response.status(500).json({ error: 1, message: 'Erro interno do servidor.' });
});

export default app;
