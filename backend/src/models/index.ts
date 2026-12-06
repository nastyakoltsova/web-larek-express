import mongoose, { Schema } from 'mongoose';
import validator from 'validator';

const text = (label: string, max = 500): mongoose.SchemaTypeOptions<string> => ({
  type: String,
  required: [true, `${label} обязательно`],
  trim: true,
  minlength: [1, `${label} слишком короткое`],
  maxlength: [max, `${label} слишком длинное`],
});
interface Image { fileName: string; originalName: string }
interface ProductData {
  title: string; description: string; category: string; image: Image; price: number | null;
}
interface UserData { email: string; name: string; password: string; refreshTokens: string[] }
interface OrderData {
  payment: string; email: string; phone: string; address: string; total: number;
  items: mongoose.Types.ObjectId[];
}
const imageSchema = new Schema<Image>({
  fileName: text('Имя файла', 500),
  originalName: text('Исходное имя файла', 255),
}, { _id: false });
const productSchema = new Schema<ProductData>({
  title: text('Название', 200),
  description: text('Описание', 5000),
  category: { type: String, required: [true, 'Категория обязательна'], enum: { values: ['софт-скил', 'хард-скил', 'другое', 'дополнительное', 'кнопка'], message: 'Неизвестная категория' } },
  image: { type: imageSchema, required: [true, 'Изображение обязательно'] },
  price: { type: Number, default: null, min: [0, 'Цена не может быть отрицательной'] },
}, { versionKey: false });
const email = {
  ...text('Email', 254),
  lowercase: true,
  validate: { validator: (value: string) => validator.isEmail(value), message: 'Некорректный email' },
};
const userSchema = new Schema<UserData>({
  email: { ...email, unique: true },
  name: { ...text('Имя', 200), required: false, default: 'Пользователь' },
  password: { ...text('Пароль', 255), select: false },
  refreshTokens: { type: [String], default: [], select: false },
}, { versionKey: false });
const orderSchema = new Schema<OrderData>({
  payment: { type: String, required: [true, 'Способ оплаты обязателен'], enum: { values: ['card', 'online'], message: 'Неизвестный способ оплаты' } },
  email,
  phone: text('Телефон', 50),
  address: text('Адрес', 500),
  total: { type: Number, required: [true, 'Сумма обязательна'], min: [0, 'Сумма не может быть отрицательной'] },
  items: { type: [{ type: Schema.Types.ObjectId, ref: 'Product' }], required: [true, 'Товары обязательны'], validate: { validator: (items: unknown[]) => items.length > 0, message: 'Корзина пуста' } },
}, { timestamps: true, versionKey: false });
export const Product = mongoose.model('Product', productSchema);
export const User = mongoose.model('User', userSchema);
export const Order = mongoose.model('Order', orderSchema);
