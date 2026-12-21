// Runs a local MongoDB for development. Data is kept in server/.data between restarts.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

const port = 27017;
const dbPath = path.resolve(import.meta.dirname, '../.data');

const inUse = await new Promise((resolve) => {
  const socket = net.connect(port, '127.0.0.1');
  socket.once('connect', () => { socket.destroy(); resolve(true); });
  socket.once('error', () => resolve(false));
});

if (inUse) {
  console.log(`Port ${port} is already in use. Using the MongoDB that is running there.`);
} else {
  fs.mkdirSync(dbPath, { recursive: true });
  const mongo = await MongoMemoryServer.create({ instance: { port, dbPath, storageEngine: 'wiredTiger' } });
  console.log(`Local MongoDB is running on port ${port}. Data folder: ${dbPath}`);

  const stop = async () => {
    await mongo.stop({ doCleanup: false });
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
