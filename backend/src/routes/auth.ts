import { Router } from 'express';
import auth from '../middlewares/auth';
import {
  register, login, refresh, getUser, logout,
} from '../controllers/auth';
import { validateRegister, validateLogin } from './validation';

const router = Router();
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/token', refresh);
router.get('/user', auth, getUser);
router.get('/logout', logout);
export default router;
