import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectToDatabase } from './src/config/db.js';
import productsRouter from './src/routes/products.js';
import cartRouter from './src/routes/cart.js';
import checkoutRouter from './src/routes/checkout.js';
import { seedProductsIfEmpty } from './src/seed/seedProducts.js';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    db: {
      readyState: mongoose.connection.readyState // 0=disconnected,1=connected,2=connecting,3=disconnecting
    }
  });
});

app.use('/api/products', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/checkout', checkoutRouter);

async function start() {
  await connectToDatabase();
  await seedProductsIfEmpty();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exit(1);
});


