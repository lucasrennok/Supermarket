import express from 'express';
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

export default app;
