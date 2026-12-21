import mongoose from 'mongoose';

/** Connects or throws. There is no fallback database, so data can never be written somewhere temporary. */
export async function connectDB(uri, { timeoutMs = 15000 } = {}) {
  const namesDatabase = /^[^/]+\/\/[^/]+\/[^?]/.test(uri);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: timeoutMs,
    maxPoolSize: 10, // The free Atlas cluster allows 500 connections for all copies of the API together.
    ...(!namesDatabase && { dbName: 'tripmate' }), // Atlas gives an address without a name.
  });
  // Unique email and lookup indexes must exist before the first request.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  return mongoose.connection;
}

export const isDBConnected = () => mongoose.connection.readyState === 1;
