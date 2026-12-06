import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ quiet: true });
export const publicPath = path.resolve(process.cwd(), 'src/public');
export const uploadPath = path.resolve(publicPath, process.env.UPLOAD_PATH || 'images');
export const tempPath = path.resolve(process.cwd(), process.env.UPLOAD_PATH_TEMP || 'temp');
export const accessSecret = process.env.AUTH_ACCESS_TOKEN_SECRET || 'dev-access-secret';
export const refreshSecret = process.env.AUTH_REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
