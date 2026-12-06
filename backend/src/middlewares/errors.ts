import { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { isCelebrateError } from 'celebrate';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export const asyncHandler = (handler: RequestHandler): RequestHandler => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) { next(err); return; }
  let status = 500;
  let message = 'Внутренняя ошибка сервера';
  if (err instanceof HttpError) {
    status = err.status; message = err.message;
  } else if (isCelebrateError(err)) {
    status = 400;
    message = Array.from(err.details.values())[0]?.message || 'Некорректные данные';
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400; message = Object.values(err.errors)[0]?.message || 'Некорректные данные';
  } else if (err instanceof mongoose.Error.CastError || err instanceof SyntaxError) {
    status = 400; message = 'Некорректные данные';
  } else if (err.code === 'ENOENT') {
    status = 400; message = 'Загруженный файл не найден';
  } else if (err.code === 11000) { status = 409; message = 'Пользователь с таким email уже существует'; } else if (err.name === 'MulterError') { status = 400; message = 'Ошибка загрузки файла'; } else if (err.status === 404) { status = 404; message = 'Ресурс не найден'; }
  res.status(status).json({ message });
};
