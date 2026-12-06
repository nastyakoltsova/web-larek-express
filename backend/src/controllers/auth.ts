import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { createHash, randomUUID } from 'crypto';
import { User } from '../models';
import { accessSecret, refreshSecret } from '../config';
import { asyncHandler, HttpError } from '../middlewares/errors';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const cookieOptions = {
  httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/auth',
};
const publicUser = (user: { email: string; name: string }) => ({
  email: user.email, name: user.name,
});
type TokenUser = { _id: { toString(): string }; email: string; name: string };
async function issueTokens(user: TokenUser, res: Response, oldToken?: string) {
  const payload = { _id: user._id.toString() };
  const accessToken = jwt.sign(payload, accessSecret, { expiresIn: (process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m') as SignOptions['expiresIn'] });
  const refreshToken = jwt.sign({ ...payload, jti: randomUUID() }, refreshSecret, { expiresIn: (process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d') as SignOptions['expiresIn'] });
  if (oldToken) {
    const updated = await User.findOneAndUpdate({ _id: user._id, refreshTokens: hash(oldToken) }, [{ $set: { refreshTokens: { $concatArrays: [{ $setDifference: ['$refreshTokens', [hash(oldToken)]] }, [hash(refreshToken)]] } } }]);
    if (!updated) throw new HttpError(401, 'Необходима авторизация');
  } else await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: hash(refreshToken) } });
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  return {
    success: true, user: publicUser(user), accessToken, refreshToken,
  };
}
export const register = asyncHandler(async (req, res) => {
  const { email, name, password } = req.body;
  const user = await User.create({ email, name, password: await bcrypt.hash(password, 12) });
  res.status(201).json(await issueTokens(user, res));
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Неверные email или пароль');
  res.json(await issueTokens(user, res));
});
export const refresh = asyncHandler(async (req, res, next) => {
  const token: string | undefined = req.cookies?.refreshToken;
  if (!token) { next(new HttpError(401, 'Необходима авторизация')); return; }
  let id: string;
  try {
    const payload = jwt.verify(token, refreshSecret);
    if (typeof payload === 'string' || typeof payload._id !== 'string') { next(new HttpError(401, 'Необходима авторизация')); return; }
    id = payload._id;
  } catch { next(new HttpError(401, 'Необходима авторизация')); return; }
  const user = await User.findOne({ _id: id, refreshTokens: hash(token) });
  if (!user) throw new HttpError(401, 'Необходима авторизация');
  res.json(await issueTokens(user, res, token));
});
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user?._id);
  if (!user) throw new HttpError(401, 'Необходима авторизация');
  res.json({ success: true, user: publicUser(user) });
});
export const logout = asyncHandler(async (req, res) => {
  const token: string | undefined = req.cookies?.refreshToken;
  if (token) {
    const tokenHash = hash(token);
    await User.updateOne({ refreshTokens: tokenHash }, { $pull: { refreshTokens: tokenHash } });
  }
  res.clearCookie('refreshToken', cookieOptions).json({ success: true });
});
