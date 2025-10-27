import { Request, Response } from 'express';
import { PaystackService } from '../services/paystackService';

export const paystackHandlers = {
  async getBankList(req: Request, res: Response): Promise<void> {
    try {
      const banks = await PaystackService.getBankList();
      res.status(200).json({
        data: banks,
        ok: true,
      });
    } catch (error) {
      res.status(500).json({
        error: 'An error occurred while fetching bank list',
        ok: false,
      });
    }
  },

  async verifyAccount(req: Request, res: Response): Promise<void> {
    try {
      const { bankCode, accountNumber } = req.body;

      if (!bankCode || !accountNumber) {
        res.status(400).json({
          ok: false,
          error: 'bankCode and accountNumber are required',
        });
        return;
      }

      const response = await PaystackService.verifyAccount(
        String(bankCode),
        String(accountNumber)
      );

      res.status(200).json({
        ok: true,
        data: response,
      });
    } catch (error) {
      res.status(500).json({
        error: 'An error occurred while verifying account',
        ok: false,
      });
    }
  },

  async sendMoney(req: Request, res: Response): Promise<void> {
    try {
      const { bankCode, accountNumber, amount, reason } = req.body;

      if (!bankCode || !accountNumber) {
        res.status(400).json({
          ok: false,
          error: 'Bank code and account number are required',
        });
        return;
      }

      // Verify account first
      const accountResponse = await PaystackService.verifyAccount(
        String(bankCode),
        String(accountNumber)
      );

      if (!accountResponse || !accountResponse.account_number) {
        res.status(404).json({
          ok: false,
          error:
            'Unable to verify account. Please check details and try again.',
        });
        return;
      }

      const { account_number, account_name } = accountResponse;

      // Create transfer recipient
      const recipientResponse = await PaystackService.createRecipient(
        account_name,
        account_number,
        bankCode
      );

      if (!recipientResponse || !recipientResponse.recipient_code) {
        res.status(500).json({
          ok: false,
          error: 'Failed to create transfer recipient',
        });
        return;
      }

      // Transfer money
      const transferAmount = amount || 500; // Default amount if not provided
      const transferReason = reason || 'Payment via BlockRadar';

      const transferResponse = await PaystackService.transferMoney(
        transferAmount,
        recipientResponse.recipient_code,
        transferReason
      );

      res.status(201).json({
        ok: true,
        message: 'Transfer initiated successfully',
        data: {
          transfer: transferResponse,
          recipient: recipientResponse,
        },
      });
    } catch (error: any) {
      console.error('Paystack Send Money Error:', error?.message || error);

      res.status(500).json({
        ok: false,
        error:
          error?.response?.data?.message ||
          'An error occurred while processing the transfer',
      });
    }
  },

  async createRecipient(req: Request, res: Response): Promise<void> {
    try {
      const { name, accountNumber, bankCode } = req.body;

      if (!name || !accountNumber || !bankCode) {
        res.status(400).json({
          ok: false,
          error: 'name, accountNumber, and bankCode are required',
        });
        return;
      }

      const recipient = await PaystackService.createRecipient(
        name,
        accountNumber,
        bankCode
      );

      res.status(201).json({
        ok: true,
        message: 'Recipient created successfully',
        data: recipient,
      });
    } catch (error: any) {
      res.status(500).json({
        ok: false,
        error: 'An error occurred while creating recipient',
      });
    }
  },

  async transferMoney(req: Request, res: Response): Promise<void> {
    try {
      const { amount, recipientCode, reason } = req.body;

      if (!amount || !recipientCode) {
        res.status(400).json({
          ok: false,
          error: 'amount and recipientCode are required',
        });
        return;
      }

      const transfer = await PaystackService.transferMoney(
        amount,
        recipientCode,
        reason || 'Transfer via BlockRadar'
      );

      res.status(201).json({
        ok: true,
        message: 'Transfer initiated successfully',
        data: transfer,
      });
    } catch (error: any) {
      res.status(500).json({
        ok: false,
        error: 'An error occurred while initiating transfer',
      });
    }
  },
};
