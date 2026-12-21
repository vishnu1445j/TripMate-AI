// The whole API as one Vercel Function. On your own computer server/server.js does this job.
import { createApp } from '../server/app.js';
import { connectDB } from '../server/config/db.js';
import { loadEnv } from '../server/config/env.js';

const env = loadEnv();
const app = createApp(env);

/** Kept between requests, because connecting takes a while. */
let connection;

export default async function handler(req, res) {
  try {
    await (connection ??= connectDB(env.MONGODB_URI, { timeoutMs: 8000 }));
  } catch (error) {
    connection = undefined; // The next request tries again.
    console.error(`Cannot connect to MongoDB: ${error.message}`);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'We cannot reach the database right now. Please try again in a minute.' }));
  }
  return app(req, res);
}
