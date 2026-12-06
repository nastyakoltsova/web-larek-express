import { Router } from 'express';
import create from '../controllers/orders';
import { validateOrder } from './validation';

const router = Router();
router.post('/', validateOrder, create);
export default router;
