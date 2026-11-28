import express from 'express';
import cors from 'cors';
import routes from './routes';

// App Express isolado do listen() — assim os testes podem importá-lo direto.
const app = express();
app.use(cors());
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(express.json({ limit: '20mb' }));
app.use(routes);

export default app;
