import mongoose from 'mongoose';

export async function connectToDatabase() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vibecommerce';
  const dbName = process.env.MONGODB_DB || 'vibecommerce';
  if (!mongoUri) {
    throw new Error('MONGODB_URI not set');
  }

  mongoose.set('strictQuery', true);

  // Connection event logs for visibility
  mongoose.connection.on('connected', () => {
    // eslint-disable-next-line no-console
    console.log(`MongoDB connected (db: ${dbName}) host: ${mongoose.connection.host}`);
  });
  mongoose.connection.on('error', (err) => {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    // eslint-disable-next-line no-console
    console.log('MongoDB disconnected');
  });

  await mongoose.connect(mongoUri, { dbName });

  // Simple ping to confirm connectivity
  try {
    await mongoose.connection.db.admin().ping();
    // eslint-disable-next-line no-console
    console.log('MongoDB ping: ok');
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('MongoDB ping failed:', e.message);
  }
}


