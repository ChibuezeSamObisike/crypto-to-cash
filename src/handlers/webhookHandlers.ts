import { Request, Response } from 'express';
import { BlockradarService } from '../services/blockradar';

export const webhookHandlers = {
  async processBlockradarWebhook(req: Request, res: Response): Promise<void> {
    try {
      const event = req.body;
      console.log('Event', event);
      const result = await BlockradarService.processWebhookEvent(event);

      res.status(200).json(result);
    } catch (error: any) {
      console.error('Webhook Processing Error:', error?.message || error);
      res.status(500).json({
        ok: false,
        error: 'Failed to process webhook',
      });
    }
  },

  async processPaystackWebhook(req: Request, res: Response): Promise<void> {
    try {
      const { event, data } = req.body;

      console.log(`Paystack webhook received: ${event}`);

      switch (event) {
        // ✅ Successful transfer
        case 'transfer.success':
          await this.handleTransferSuccess(data);
          break;

        // 🧩 Optional: add more cases (e.g. charge.success, invoice.payment_failed)
        default:
          console.log(`Unhandled Paystack event: ${event}`);
          break;
      }

      res.status(200).json({
        ok: true,
        message: 'Paystack webhook processed successfully',
      });
    } catch (error: any) {
      console.error('Paystack Webhook Error:', error?.message || error);
      res.status(500).json({
        ok: false,
        error: 'Failed to process Paystack webhook',
      });
    }
  },

  // ✅ Handle successful transfer
  async handleTransferSuccess(data: any) {
    console.log('✅ Transfer Success:', data.reference);

    // Example: update your transaction table
    // await db.query(
    //   'UPDATE transactions SET status = ?, updated_at = NOW() WHERE reference = ?',
    //   ['success', data.reference]
    // );

    // Example: notify user (email/SMS/queue)
    // await NotificationService.sendPaymentConfirmation(userId, data.amount);
  },
};
