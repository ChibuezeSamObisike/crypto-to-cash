import axios from 'axios';
import { PaystackService } from './paystackService';

const API_KEY =
  'KVNEeSeUOWBpgq2WHw2vRiJGvlkQ9vOFgq2rO8aMTu2L2W9fn9RAndeE2nyUP7';

const walletId = '2b5ab9d6-1bf0-4994-a90f-9d28767c3478';

const http = axios.create({
  baseURL: 'https://api.blockradar.co/v1',
});
http.defaults.headers.common['x-api-key'] = API_KEY;

export interface CreateAddressParams {
  name?: string;
  metadata?: Record<string, any>;
  disableAutoSweep?: boolean;
  enableGaslessWithdraw?: boolean;
}

export interface WebhookEvent {
  [key: string]: any;
}

export class BlockradarService {
  static async createChildAddress(params: CreateAddressParams) {
    try {
      const response = await http.post(`wallets/${walletId}/addresses`, {
        disableAutoSweep: params.disableAutoSweep ?? false,
        enableGaslessWithdraw: params.enableGaslessWithdraw ?? true,
        metadata: params.metadata || {},
        name: params.name,
      });
      return { ok: true, data: response.data };
    } catch (error: any) {
      console.error(
        'BlockRadar Create Address Error:',
        error?.response?.data || error.message
      );
      throw new Error('Failed to create address');
    }
  }

  static async getChildWallets() {
    try {
      const response = await http.get(`wallets/${walletId}/addresses`);
      return { ok: true, data: response.data };
    } catch (error: any) {
      console.error(
        'BlockRadar Get Wallets Error:',
        error?.response?.data || error.message
      );
      throw new Error('Failed to fetch wallets');
    }
  }

  static async processWebhookEvent(event: any) {
    try {
      console.log('Webhook received:', event);

      if (event.event !== 'deposit.success') {
        return {
          ok: true,
          message: 'Event ignored (not deposit.success)',
        };
      }

      //Here you could send a mail saying transaction has been received in your wallet

      const deposit = event.data;
      const { amount, currency, metadata } = deposit;

      const rateResponse = await axios.get(
        'https://api.coingecko.com/api/v3/simple/price',
        {
          params: {
            ids: 'tether',
            vs_currencies: 'ngn',
          },
        }
      );

      const usdtToNaira = rateResponse.data.tether.ngn;
      console.log('1 USDT =', usdtToNaira, 'NGN');

      const amountInNaira = parseFloat(amount) * usdtToNaira;
      console.log(`Converted amount: ₦${amountInNaira}`);

      const userId = metadata.user_id;
      const accountNumber = metadata?.account_number;

      const bankCode = metadata?.bank_code;
      const verifiedAccount = await PaystackService.verifyAccount(
        bankCode,
        accountNumber
      );

      if (!verifiedAccount?.account_name) {
        throw new Error('Invalid recipient bank details');
      }

      const recipient = await PaystackService.createRecipient(
        verifiedAccount.account_name,
        verifiedAccount.account_number,
        bankCode
      );

      const transfer = await PaystackService.transferMoney(
        amountInNaira,
        recipient.recipient_code,
        `Deposit payout for user ${userId}`
      );

      return {
        ok: true,
        message: 'Deposit processed and payout sent successfully',
        data: {
          deposit,
          conversion: { rate: usdtToNaira, amountInNaira },
          transfer,
        },
      };
    } catch (error: any) {
      console.error('Error processing webhook:', error.message);
      return {
        ok: false,
        error: error.message,
      };
    }
  }
}
