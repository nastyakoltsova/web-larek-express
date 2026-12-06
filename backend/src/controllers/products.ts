import { copyFile, mkdir } from 'fs/promises';
import path from 'path';
import { Product } from '../models';
import { tempPath, uploadPath } from '../config';
import { asyncHandler, HttpError } from '../middlewares/errors';

async function copyImage(image: { fileName: string; originalName: string }) {
  const name = path.posix.basename(image.fileName);
  await mkdir(uploadPath, { recursive: true });
  await copyFile(path.join(tempPath, name), path.join(uploadPath, name));
}
export const list = asyncHandler(async (_req, res) => {
  const items = await Product.find();
  res.json({ total: items.length, items });
});
export const get = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new HttpError(404, 'Товар не найден');
  res.json(product);
});
export const create = asyncHandler(async (req, res) => {
  const product = new Product(req.body);
  await product.validate();
  await copyImage(req.body.image);
  await product.save();
  res.status(201).json(product);
});
export const update = asyncHandler(async (req, res) => {
  const current = await Product.findById(req.params.productId);
  if (!current) throw new HttpError(404, 'Товар не найден');
  if (req.body.image && req.body.image.fileName !== current.image?.fileName) {
    await copyImage(req.body.image);
  }
  const options = { new: true, runValidators: true };
  const product = await Product.findByIdAndUpdate(req.params.productId, req.body, options);
  if (!product) throw new HttpError(404, 'Товар не найден');
  res.json(product);
});
export const remove = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.productId);
  if (!product) throw new HttpError(404, 'Товар не найден');
  res.json(product);
});
