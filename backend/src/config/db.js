import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB. Throws a clear error if the URI still has the
 * `<PASSWORD>` placeholder, since that's the most common "first-run"
 * problem when wiring Atlas credentials.
 */
export const connectDB = async () => {
  if (env.mongoUri.includes('<PASSWORD>')) {
    throw new Error(
      'MONGODB_URI still contains the <PASSWORD> placeholder. ' +
        'Edit backend/.env and replace <PASSWORD> with your Atlas password ' +
        '(URL-encode any special chars).'
    );
  }
  await mongoose.connect(env.mongoUri, {
    autoIndex: !env.isProd,
    serverSelectionTimeoutMS: 15000,
  });
  const safe = env.mongoUri.replace(/\/\/[^@]*@/, '//***@');
  console.log(`[mongo] connected → ${safe}`);
};

export const disconnectDB = () => mongoose.disconnect();
