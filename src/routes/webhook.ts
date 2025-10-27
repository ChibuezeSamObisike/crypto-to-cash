import { Router } from 'express';
import { webhookHandlers } from '../handlers/webhookHandlers';

const router = Router();

router.post('/blockradar', webhookHandlers.processBlockradarWebhook);

router.post('/paystack', webhookHandlers.processPaystackWebhook);

export { router as WebhookRouter };
