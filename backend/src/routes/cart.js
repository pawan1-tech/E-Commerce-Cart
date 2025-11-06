import { Router } from 'express';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';

const router = Router();
const MOCK_USER_ID = 'mock-user-1';

async function ensureCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
}

router.get('/', async (_req, res) => {
  try {
    const cart = await ensureCart(MOCK_USER_ID);
    await cart.populate('items.product');
    const items = cart.items.map((ci) => ({
      id: ci._id,
      productId: ci.product._id,
      title: ci.product.title,
      price: ci.product.price,
      image: ci.product.image,
      qty: ci.qty
    }));
    const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    res.json({ items, total });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cart' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { productId, qty } = req.body || {};
    if (!productId || !qty || qty < 1) {
      return res.status(400).json({ message: 'productId and qty>=1 required' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const cart = await ensureCart(MOCK_USER_ID);
    const existing = cart.items.find((it) => String(it.product) === String(productId));
    if (existing) {
      existing.qty = qty; // update qty
    } else {
      cart.items.push({ product: productId, qty });
    }
    await cart.save();
    return res.status(201).json({ message: 'Cart updated' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update cart' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cart = await ensureCart(MOCK_USER_ID);
    const before = cart.items.length;
    cart.items = cart.items.filter((it) => String(it._id) !== String(id));
    if (cart.items.length === before) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }
    await cart.save();
    return res.json({ message: 'Item removed' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to remove item' });
  }
});

export default router;


