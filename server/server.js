import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { loadEnv } from './config/env.js';

const SHUTDOWN_MS = 10_000;

function findWebsite() {
  const dir = path.resolve(import.meta.dirname, '../dist');
  if (!fs.existsSync(path.join(dir, 'index.html'))) throw new Error('The website is not built. Run: npm run build');
  return dir;
}

async function start() {
  const env = loadEnv();
  // In development Vite serves the website.
  const app = createApp(env, env.isProd ? { webDir: findWebsite() } : {});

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
    console.log(`TripMate is running on port ${server.address().port}`);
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
