import { Router } from 'express';
import { userHandlers } from '../handlers';

const router = Router();

router.post('/register', userHandlers.register);
router.get('/', userHandlers.listUsers);
router.post('/login', userHandlers.login);

export { router as UserRouter };
