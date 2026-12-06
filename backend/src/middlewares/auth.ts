import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { accessSecret } from '../config';
import { HttpError } from './errors';

declare global {
  namespace Express {
    interface Request { user?: { _id: string } }
  }
}
const auth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) { next(new HttpError(401, 'Необходима авторизация')); return; }
  try {
    const payload = jwt.verify(header.slice(7), accessSecret);
    if (typeof payload === 'string' || typeof payload._id !== 'string') {
      next(new HttpError(401, 'Необходима авторизация')); return;
    }
    req.user = { _id: payload._id };
    next();
  } catch { next(new HttpError(401, 'Необходима авторизация')); }
};

export default auth;
