import { Order, Product } from '../models';
import { asyncHandler, HttpError } from '../middlewares/errors';

const create = asyncHandler(async (req, res) => {
  const {
    payment, email, phone, address, items, total,
  } = req.body;
  const products = await Product.find({ _id: { $in: items } });
  if (products.length !== items.length || products.some((product) => product.price === null)) throw new HttpError(400, 'Некоторые товары недоступны');
  const calculatedTotal = products.reduce((sum, product) => sum + (product.price || 0), 0);
  if (total !== calculatedTotal) throw new HttpError(400, 'Неверная сумма заказа');
  const order = await Order.create({
    payment, email, phone, address, items, total: calculatedTotal,
  });
  res.status(201).json({ id: order.id, total: calculatedTotal });
});

export default create;
