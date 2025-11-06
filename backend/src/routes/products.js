import { Router } from 'express';
import { Product } from '../models/Product.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: 1 }).limit(20);
    res.json(products.map(p => ({ id: p._id, title: p.title, price: p.price, image: p.image })));
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
});

export default router;


