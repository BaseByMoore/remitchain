import express from 'express';
import cors from 'cors';
import { config } from './config';
import paymentsRouter from './routes/payments';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/', paymentsRouter);

app.listen(config.port, () => {
  console.log(`remitchain server running on port ${config.port} (${config.stellarNetwork})`);
});
