import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mongoMemoryServer = null;
let dbMode = 'disconnected';

export const getDBMode = () => dbMode;

export const getDBStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
};

export const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI;
  const isRemote = configuredUri && (configuredUri.startsWith('mongodb+srv://') || !configuredUri.includes('localhost') && !configuredUri.includes('127.0.0.1'));
  const uri = configuredUri || 'mongodb://localhost:27017/workshopparts';

  // Try configured or local MongoDB first (longer timeout for remote Atlas clusters)
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: isRemote ? 10000 : 2500,
    });
    dbMode = isRemote ? 'cloud-atlas' : 'local-mongodb';
    console.log(`[MongoDB] Connected (${dbMode}) to host: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.warn(`[MongoDB] Configured/local MongoDB not accessible (${err.message}).`);
    console.log(`[MongoDB] Initializing Embedded Persistent MongoDB for zero-config runtime...`);

    try {
      const dbPath = path.resolve(__dirname, '../../data/db');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      mongoMemoryServer = await MongoMemoryServer.create({
        instance: {
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
      const memUri = mongoMemoryServer.getUri();
      const conn = await mongoose.connect(memUri);
      dbMode = 'embedded-persistent';
      console.log(`[MongoDB] Embedded Persistent MongoDB running (data path: ${dbPath})`);
      return conn;
    } catch (memErr) {
      console.warn(`[MongoDB] Persistent wiredTiger fallback to in-memory:`, memErr.message);
      mongoMemoryServer = await MongoMemoryServer.create();
      const memUri = mongoMemoryServer.getUri();
      const conn = await mongoose.connect(memUri);
      dbMode = 'embedded-memory';
      console.log(`[MongoDB] Embedded in-memory MongoDB running`);
      return conn;
    }
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    dbMode = 'disconnected';
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
  } catch (error) {
    console.error('Error closing database connection:', error);
  }
};
