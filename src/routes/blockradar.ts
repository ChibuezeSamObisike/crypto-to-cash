import { Router } from 'express';
import { blockradarHandlers } from '../handlers';
import { authMiddleWare } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleWare);

router
  .route('/address')
  .post(blockradarHandlers.createChildAddress)
  .get(blockradarHandlers.getChildWallets);

export { router as BlockRadarRouter };
