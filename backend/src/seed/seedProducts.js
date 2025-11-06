import { Product } from '../models/Product.js';
import fetch from 'node-fetch';

const HARDCODED = [
  { title: 'Basic Tee', price: 20, image: 'https://picsum.photos/seed/tee/300' },
  { title: 'Denim Jacket', price: 70, image: 'https://picsum.photos/seed/jacket/300' },
  { title: 'Sneakers', price: 55, image: 'https://picsum.photos/seed/sneaker/300' },
  { title: 'Backpack', price: 40, image: 'https://picsum.photos/seed/backpack/300' },
  { title: 'Cap', price: 15, image: 'https://picsum.photos/seed/cap/300' }
];

export async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count > 0) return;

  // Try Fake Store API first; fall back to hardcoded
  try {
    const resp = await fetch('https://fakestoreapi.com/products?limit=8', { timeout: 7000 });
    if (resp.ok) {
      const data = await resp.json();
      const mapped = data.map((p) => ({
        title: p.title,
        price: Math.round(Number(p.price) * 100) / 100,
        image: p.image,
        description: p.description
      }));
      await Product.insertMany(mapped);
      return;
    }
  } catch (_e) {
    // ignore and use fallback
  }

  await Product.insertMany(HARDCODED);
}


