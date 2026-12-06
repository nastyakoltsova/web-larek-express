import { Joi, Segments, celebrate } from 'celebrate';

const objectId = Joi.string().hex().length(24).required();
const image = Joi.object({
  fileName: Joi.string().pattern(/^\/images\/[a-f0-9-]{36}\.(jpg|png|gif|svg)$/).required(),
  originalName: Joi.string().min(1).max(255).required(),
});
const product = {
  title: Joi.string().trim().min(1).max(200),
  description: Joi.string().trim().min(1).max(5000),
  category: Joi.string().valid('софт-скил', 'хард-скил', 'другое', 'дополнительное', 'кнопка'),
  image,
  price: Joi.number().min(0).allow(null),
};
export const validateId = celebrate({ [Segments.PARAMS]: Joi.object({ productId: objectId }) });
export const validateCreateProduct = celebrate({
  [Segments.BODY]: Joi.object({
    ...product,
    title: product.title.required(),
    description: product.description.required(),
    category: product.category.required(),
    image: image.required(),
  }),
});
export const validateUpdateProduct = celebrate({
  [Segments.PARAMS]: Joi.object({ productId: objectId }),
  [Segments.BODY]: Joi.object(product).min(1),
});
export const validateRegister = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().max(254).required(),
    password: Joi.string().min(8).max(72).required(),
    name: Joi.string().trim().min(1).max(200),
  }),
});
export const validateLogin = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().max(254).required(),
    password: Joi.string().min(1).max(72).required(),
  }),
});
export const validateOrder = celebrate({
  [Segments.BODY]: Joi.object({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email().max(254).required(),
    phone: Joi.string().trim().min(1).max(50)
      .required(),
    address: Joi.string().trim().min(1).max(500)
      .required(),
    total: Joi.number().min(0).required(),
    items: Joi.array().items(objectId).min(1).unique()
      .required(),
  }),
});
