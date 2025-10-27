import { Request, Response } from 'express';
import { UserService } from '../services/user';
import { PasswordService } from '../services/bcryptPassword';
import { JwtService } from '../services/jwtService';
import { BlockradarService } from '../services/blockradar';

export const userHandlers = {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password, bankCode, accountNumber } = req.body ?? {};
      if (!name || !email || !password || !bankCode || !accountNumber) {
        res.status(400).json({
          ok: false,
          error:
            'name, password, bank code, account number and email are required',
        });
        return;
      }

      const hashedPassword: string = await PasswordService.hashPassword(
        password
      );
      const result = await UserService.registerUser(
        name.trim(),
        email.trim(),
        hashedPassword,
        bankCode,
        accountNumber
      );

      if (!result.ok) {
        res.status(409).json(result);
        return;
      }

      try {
        if (!result.data) {
          throw new Error('User data not available');
        }

        const walletResult = await BlockradarService.createChildAddress({
          name: `${name}'s Wallet`,
          metadata: {
            user_id: result.data.id,
            email: email,
            name: name,
            bank_code: bankCode,
            account_number: accountNumber,
            created_at: new Date().toISOString(),
          },
          disableAutoSweep: false,
          enableGaslessWithdraw: true,
        });

        res.status(201).json({
          ...result,
          data: {
            ...result.data,
            wallet: walletResult.data,
          },
        });
      } catch (walletError: any) {
        console.error('Wallet creation failed:', walletError.message);

        res.status(201).json({
          ...result,
          warning: 'User created successfully, but wallet creation failed',
          wallet_error: walletError.message,
        });
      }
    } catch (error) {
      res.status(500).json({
        ok: false,
        error: 'Internal server error',
      });
    }
  },

  async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const result = await UserService.listUsers();
      res.json(result);
    } catch (error) {
      res.status(500).json({
        ok: false,
        error: 'Internal server error',
      });
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          ok: false,
          error: 'email and password are required',
        });
        return;
      }

      const result = await UserService.loginUsers(email);
      if (!result.ok || !result.data) {
        res.status(401).json(result);
        return;
      }

      if (!result.data.password) {
        res.status(401).json({
          ok: false,
          error: 'Invalid credentials',
        });
        return;
      }

      const checkMatch = await PasswordService.comparePassword(
        password,
        result.data.password
      );

      if (!checkMatch) {
        res.status(401).json({
          ok: false,
          error: 'Invalid credentials',
        });
        return;
      }

      const { password: _, ...userWithoutPassword } = result.data;
      res.status(200).json({
        ok: true,
        data: {
          ...userWithoutPassword,
          token: JwtService.sign(userWithoutPassword),
        },
      });
    } catch (error) {
      res.status(500).json({
        ok: false,
        error: 'Internal server error',
      });
    }
  },
};
