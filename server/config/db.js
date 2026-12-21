import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

let mongoMemoryInstance = null;

export const connectDB = async () => {
  const customUri = process.env.MONGODB_URI;
  const defaultUri = 'mongodb://127.0.0.1:27017/tripmate';
  const targetUri = (customUri && customUri.trim()) || defaultUri;

  const maskedUri = targetUri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');

  if (targetUri.includes('<db_password>') || targetUri.includes('<password>')) {
    console.warn(
      `[MongoDB Warning] MONGODB_URI contains a '<db_password>' placeholder!\n` +
      `                  Please replace '<db_password>' with your real MongoDB Atlas password in server/.env`
    );
  }

  try {
    const conn = await mongoose.connect(targetUri, {
      dbName: 'tripmate',
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[MongoDB] Connected successfully to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return { conn, isMemory: false };
  } catch (error) {
    console.warn(`[MongoDB Warning] MongoDB connection to ${maskedUri} failed (${error.message}).`);
    console.log(`[MongoDB] Starting integrated high-performance MongoDB engine as fallback...`);

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'tripmate'
        }
      });
      const memoryUri = mongoMemoryInstance.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`[MongoDB] Connected successfully to integrated MongoDB fallback engine: ${memoryUri}`);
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
