import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { loadEnv } from './config/env.js';

const SHUTDOWN_MS = 10_000;

async function start() {
  const env = loadEnv();
  const app = createApp(env);

  try {
    await connectDB(env.MONGODB_URI);
  } catch (error) {
    const hint = env.isProd ? '' : '\nFor local work, start the database with: npm run db';
    throw new Error(`Cannot connect to MongoDB: ${error.message}${hint}`);
  }

  const server = app.listen(env.PORT, (error) => {
    if (error) {
      console.error(`Cannot listen on port ${env.PORT}: ${error.message}`);
      process.exit(1);
    }
    console.log(`TripMate API is running on port ${server.address().port}`);
  });

  const shutdown = () => {
    setTimeout(() => process.exit(1), SHUTDOWN_MS).unref();
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
