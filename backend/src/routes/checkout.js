import { Router } from 'express';
import { Cart } from '../models/Cart.js';

const router = Router();
const MOCK_USER_ID = 'mock-user-1';

router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email required' });
    }
    const cart = await Cart.findOne({ userId: MOCK_USER_ID }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }
    const total = cart.items.reduce((sum, it) => sum + it.product.price * it.qty, 0);
    const timestamp = new Date().toISOString();

    // mock checkout - clear cart
    cart.items = [];
    await cart.save();

    return res.json({
      receipt: {
        name,
        email,
        total,
        timestamp
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Checkout failed' });
  }
});

export default router;


