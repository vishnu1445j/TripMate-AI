import mongoose from 'mongoose';

let mongoMemoryInstance = null;

export const connectDB = async () => {
  const customUri = process.env.MONGODB_URI;
  const defaultUri = 'mongodb://127.0.0.1:27017/tripmate';
  const targetUri = customUri || defaultUri;

  try {
    const conn = await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[MongoDB] Connected successfully to external MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return { conn, isMemory: false };
  } catch (error) {
    console.warn(`[MongoDB Warning] External MongoDB unavailable at ${targetUri} (${error.message}).`);
    console.log(`[MongoDB] Starting integrated high-performance MongoDB engine...`);

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'tripmate'
        }
      });
      const memoryUri = mongoMemoryInstance.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`[MongoDB] Connected successfully to integrated MongoDB engine: ${memoryUri}`);
      return { conn, isMemory: true };
    } catch (memErr) {
      console.error(`[MongoDB Error] Failed to start integrated MongoDB engine:`, memErr.message);
      return null;
    }
  }
};

export const getDBStatus = () => {
  const dbStatus = mongoose.connection.readyState;
  const statusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    provider: 'MongoDB',
    state: statusMap[dbStatus] || 'unknown',
    connected: dbStatus === 1,
    isMemory: Boolean(mongoMemoryInstance),
    host: mongoose.connection.host || 'unknown',
    name: mongoose.connection.name || 'tripmate'
  };
};
