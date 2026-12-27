/**
 * Vercel Serverless Entry Point (`backend/api/index.js`)
 * -----------------------------------------------------------
 * Wraps the Express app (`src/app.js`) for Vercel Node.js Serverless Functions.
 * - Reuses the cached MongoDB Atlas connection across warm invocations.
 * - Runs non-destructive seeding at most once per cold container.
 * - Local development continues to use `server.js` (with Socket.io).
 */
require('dotenv').config();
const app = require('../src/app');
const connectDB = require('../src/database/connection');
const { seedQuestionsIfNeeded } = require('../src/services/quiz.service');
const { seedCatalogIfNeeded } = require('../src/services/catalog.service');

let seedPromise = null;

async function ensureReady() {
  await connectDB();
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        await seedQuestionsIfNeeded();
      } catch (e) {
        console.warn('⚠️  Quiz seeding skipped:', e.message);
      }
      try {
        await seedCatalogIfNeeded();
      } catch (e) {
        console.warn('⚠️  Catalog seeding skipped:', e.message);
      }
    })();
  }
  await seedPromise;
}

module.exports = async (req, res) => {
  // Health/root checks respond immediately even while DB warms up
  if (req.url === '/' || req.url === '/health') {
    return app(req, res);
  }

  try {
    await ensureReady();
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    return res.status(503).json({ error: 'Database unavailable. Please try again.' });
  }

  return app(req, res);
};
