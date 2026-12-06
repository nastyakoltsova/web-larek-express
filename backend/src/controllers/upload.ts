import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { tempPath } from '../config';
import { asyncHandler, HttpError } from '../middlewares/errors';

const upload = asyncHandler(async (req, res) => {
  const { file } = req;
  if (!file) throw new HttpError(400, 'Файл не передан');
  const data = file.buffer;
  const mime = file.mimetype;
  let ext = '';
  if (['image/jpeg', 'image/jpg'].includes(mime) && data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) ext = 'jpg';
  else if (mime === 'image/png' && data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') ext = 'png';
  else if (mime === 'image/gif' && ['GIF87a', 'GIF89a'].includes(data.subarray(0, 6).toString())) ext = 'gif';
  else if (mime === 'image/svg+xml') {
    const svg = data.toString('utf8');
    if (/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(svg) && !/<\s*(?:script|foreignObject|iframe|object|embed)\b|\bon\w+\s*=|(?:href|src)\s*=\s*['"]\s*(?:javascript:|https?:|\/\/)|<!|<\?xml-stylesheet/i.test(svg)) ext = 'svg';
  }
  if (!ext) throw new HttpError(400, 'Недопустимый формат изображения');
  await mkdir(tempPath, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  await writeFile(path.join(tempPath, name), bytes);
  res.status(201).json({ fileName: `/images/${name}`, originalName: file.originalname });
});

export default upload;
