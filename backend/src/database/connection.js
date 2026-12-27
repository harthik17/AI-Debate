/**
 * MongoDB Connection Helper
 * -----------------------------------------------------------
 * Reads `process.env.MONGO_URI || process.env.MONGODB_URI` and connects
 * to MongoDB Atlas (or any configured MongoDB instance).
 * - Caches the connection promise across Vercel serverless invocations.
 * - Prints "MongoDB Connected Successfully" ONLY after connection succeeds.
 * - Uses embedded `mongodb-memory-server` fallback ONLY outside Vercel
 *   when no URI is set (or `USE_EMBEDDED_FALLBACK=true`).
 */
const dns = require('dns');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const isServerless = Boolean(process.env.VERCEL);

// Help local Atlas SRV lookups on restrictive networks (skip on Vercel serverless)
if (!isServerless) {
  dns.setDefaultResultOrder('ipv4first');
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1']);
}

let connectPromise = null;
let memoryServer = null;

async function startEmbeddedMongo() {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.join(__dirname, '../../.data/mongodb');
  fs.mkdirSync(dbPath, { recursive: true });

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbPath,
      dbName: 'ai-debate-partner',
      storageEngine: 'wiredTiger',
    },
  });

  const localUri = memoryServer.getUri('ai-debate-partner');
  const conn = await mongoose.connect(localUri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 30000,
  });
  console.log(`Embedded MongoDB ready (persistent data: ${dbPath})`);
  return conn;
}

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (uri) {
    connectPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 30000,
        maxPoolSize: isServerless ? 5 : 10,
        ...(isServerless ? {} : { family: 4 }),
      })
      .then((conn) => {
        console.log('MongoDB Connected Successfully');
        console.log(`📦 Host: ${conn.connection.host} | Database: ${conn.connection.name}`);
        return conn;
      })
      .catch(async (error) => {
        connectPromise = null;
        console.error('❌ MongoDB Atlas connection failed:', error.message);
        console.warn('💡 Check Atlas → Network Access (allow 0.0.0.0/0 for Vercel or your IP) and credentials.');

        if (!isServerless && process.env.USE_EMBEDDED_FALLBACK === 'true') {
          console.warn('🔄 USE_EMBEDDED_FALLBACK=true — starting embedded local MongoDB...');
          return await startEmbeddedMongo();
        }
        throw error;
      });

    return connectPromise;
  }

  if (isServerless) {
    throw new Error('Missing MONGO_URI or MONGODB_URI environment variable.');
  }

  console.warn('⚠️  Neither MONGO_URI nor MONGODB_URI is set — starting embedded local MongoDB...');
  connectPromise = startEmbeddedMongo().catch((err) => {
    connectPromise = null;
    throw err;
  });
  return connectPromise;
};

const closeDB = async () => {
  try {
    await mongoose.disconnect();
  } catch (_) {}
  if (memoryServer) {
    try {
      await memoryServer.stop();
    } catch (_) {}
    memoryServer = null;
  }
  connectPromise = null;
};

if (!isServerless) {
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, async () => {
      await closeDB();
      process.exit(0);
    });
  }
  process.once('SIGUSR2', async () => {
    await closeDB();
    process.kill(process.pid, 'SIGUSR2');
  });
}

mongoose.connection.on('disconnected', () => {
  connectPromise = null;
  console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB Connected Successfully');
});

module.exports = connectDB;
