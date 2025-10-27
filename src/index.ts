// src/index.ts
import express from 'express';
import { config } from 'dotenv';
import { UserRouter } from './routes/user';
import { BlockRadarRouter } from './routes/blockradar';
import { PaystackRouter } from './routes/paystack';
import { WebhookRouter } from './routes/webhook';

config();
const app = express();

app.use(express.json());
app.use('/api/users', UserRouter);
app.use('/api/blockradar', BlockRadarRouter);
app.use('/api/paystack', PaystackRouter);
app.use('/api/webhooks', WebhookRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = Number(process.env.PORT || 3005);
app.listen(PORT, () => console.log(`Listening on :${PORT}`));
