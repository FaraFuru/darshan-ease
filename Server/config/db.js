import mongoose from 'mongoose';
import dns from 'node:dns';

let cachedPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not defined');
  }

  // Windows local ISP DNS workaround for MongoDB Atlas SRV lookup
  if (!process.env.VERCEL && uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // Fallback gracefully if system DNS override is restricted
    }
  }

  cachedPromise = mongoose
    .connect(uri, {
      family: 4,
      serverSelectionTimeoutMS: 20000,
    })
    .then((conn) => {
      if (process.env.NODE_ENV !== 'test') {
        console.log(`MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
      }
      return conn.connection;
    })
    .catch((err) => {
      cachedPromise = null;
      throw err;
    });

  return cachedPromise;
};

export default connectDB;
