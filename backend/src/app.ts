import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import expressWinston from 'express-winston';
import winston from 'winston';
import { publicPath, uploadPath } from './config';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import orderRoutes from './routes/orders';
import auth from './middlewares/auth';
import { errorHandler, HttpError } from './middlewares/errors';
import upload from './controllers/upload';

const app = express();
const loggerFormat = winston.format.combine(winston.format.timestamp(), winston.format.json());
app.use(expressWinston.logger({
  transports: [new winston.transports.File({ filename: 'request.log' })], format: loggerFormat, meta: true, requestWhitelist: ['method', 'url'], responseWhitelist: ['statusCode'],
}));
app.use(cors({ origin: process.env.ORIGIN_ALLOW || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/images', express.static(uploadPath, {
  setHeaders: (res) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
}));
app.use(express.static(publicPath));
app.use('/auth', authRoutes);
app.use('/product', productRoutes);
app.use('/order', orderRoutes);
app.post('/upload', auth, multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }).single('file'), upload);
app.use((_req, _res, next) => next(new HttpError(404, 'Ресурс не найден')));
app.use(expressWinston.errorLogger({ transports: [new winston.transports.File({ filename: 'error.log' })], format: loggerFormat }));
app.use(errorHandler);
if (require.main === module) {
  mongoose.connect(process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek')
    .then(() => { app.listen(Number(process.env.PORT) || 3000, () => console.log(`Server listening on port ${process.env.PORT || 3000}`)); })
    .catch((err) => { console.error('Database connection failed', err); process.exitCode = 1; });
}
export default app;
