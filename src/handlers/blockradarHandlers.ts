import { Request, Response } from 'express';
import { BlockradarService } from '../services/blockradar';

export const blockradarHandlers = {
  async createChildAddress(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        metadata,
        disableAutoSweep = true,
        enableGaslessWithdraw = true,
      } = req.body;

      const result = await BlockradarService.createChildAddress({
        name,
        metadata,
        disableAutoSweep,
        enableGaslessWithdraw,
      });

      res.json(result);
    } catch (error: any) {
      console.error(
        'BlockRadar Create Address Error:',
        error?.message || error
      );
      res.status(500).json({
        ok: false,
        error: 'Failed to create address',
      });
    }
  },

  async getChildWallets(req: Request, res: Response): Promise<void> {
    try {
      const result = await BlockradarService.getChildWallets();
      res.json(result);
    } catch (error: any) {
      console.error('BlockRadar Get Wallets Error:', error?.message || error);
      res.status(500).json({
        ok: false,
        error: 'Failed to fetch wallets',
      });
    }
  },
};
