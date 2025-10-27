import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const http = axios.create({
  baseURL: 'https://api.paystack.co/',
  headers: {
    Authorization: `Bearer ${process.env.PAYSTACK_PRIVATE_KEY}`,
  },
});

http.defaults.headers.common['Authorization'] =
  'Bearer ' + process.env.PAYSTACK_PRIVATE_KEY;
http.defaults.headers.common['Content-Type'] = 'application/json';

export class PaystackService {
  static async getBankList() {
    try {
      const response = await http.get('/bank');
      return response.data.data;
    } catch (error: any) {
      console.error(error.response?.data || error.message);
      throw new Error('Failed to fetch bank list');
    }
  }

  static async getBankCodeByName(bankName: string) {
    const banks = await this.getBankList();
    const bank = banks.find((b: any) =>
      b.name.toLowerCase().includes(bankName.toLowerCase())
    );

    if (!bank) {
      throw new Error(`Bank not found: ${bankName}`);
    }

    return bank.code;
  }

  static async createRecipient(
    name: string,
    accountNumber: string,
    bankCode: string
  ) {
    try {
      const response = await http.post('/transferrecipient', {
        type: 'nuban',
        name,
        account_number: accountNumber,
        bank_code: bankCode,
        currency: 'NGN',
      });

      return response.data.data;
    } catch (error: any) {
      console.error(error.response?.data || error.message);
      throw new Error('Failed to create recipient');
    }
  }

  static async transferMoney(
    amount: number,
    recipientCode: string,
    reason = 'Payout'
  ) {
    try {
      const response = await http.post('/transfer', {
        source: 'balance',
        amount: amount * 100,
        recipient: recipientCode,
        reason,
      });

      return response.data.data;
    } catch (error: any) {
      console.error(error.response?.data || error.message);
      throw new Error('Failed to transfer money');
    }
  }

  static async verifyAccount(bankCode: string, accountNumber: string) {
    try {
      const response = await http.get(
        `/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,

        {
          headers: {
            Authorization: 'Bearer ' + process.env.PAYSTACK_PRIVATE_KEY,
          },
        }
      );

      // returns { account_name, account_number, bank_id }
      return response.data.data;
    } catch (error: any) {
      console.error(
        'Paystack API Error:',
        error.response?.data || error.message
      );

      // Handle specific Paystack errors
      if (error.response?.data) {
        const paystackError = error.response.data;
        throw new Error(paystackError.message || 'Failed to verify account');
      }

      throw new Error('Failed to verify account');
    }
  }
}
