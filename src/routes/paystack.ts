import { Router } from 'express';
import { paystackHandlers } from '../handlers';

const router = Router();

router.get('/get-bank', paystackHandlers.getBankList);
router.post('/verify-account', paystackHandlers.verifyAccount);
router.post('/send-money', paystackHandlers.sendMoney);
router.post('/create-recipient', paystackHandlers.createRecipient);
router.post('/transfer', paystackHandlers.transferMoney);

export { router as PaystackRouter };
