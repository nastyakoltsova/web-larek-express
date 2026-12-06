import { Router } from 'express';
import auth from '../middlewares/auth';
import {
  list, get, create, update, remove,
} from '../controllers/products';
import { validateId, validateCreateProduct, validateUpdateProduct } from './validation';

const router = Router();
router.get('/', list);
router.get('/:productId', validateId, get);
router.post('/', auth, validateCreateProduct, create);
router.patch('/:productId', auth, validateUpdateProduct, update);
router.delete('/:productId', auth, validateId, remove);
export default router;
