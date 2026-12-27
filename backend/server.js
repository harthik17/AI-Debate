/**
 * Server Entry Point
 * -----------------------------------------------------------
 * 1. Loads environment variables from `.env`
 * 2. Wraps the Express app (`src/app.js`) in an HTTP server
 * 3. Attaches Socket.io (`src/sockets/socket.handler.js`) for live debate events
 * 4. Connects to MongoDB Atlas (`src/database/connection.js`) and seeds
 *    missing quiz questions, topics, and fallacies non-destructively
 * 5. Starts listening on PORT (default 5000)
 */
require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { initializeSocket } = require('./src/sockets/socket.handler');
const connectDB = require('./src/database/connection');
const { seedQuestionsIfNeeded } = require('./src/services/quiz.service');
const { seedCatalogIfNeeded } = require('./src/services/catalog.service');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Initialize Socket.io
initializeSocket(server);

// Start HTTP server immediately
server.listen(PORT, () => {
  console.log(`🚀 AI Debate Partner Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Client URL: ${process.env.CLIENT_URL}`);
});

// Connect to MongoDB and seed missing default records (non-destructive)
connectDB()
  .then(async () => {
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
  })
  .catch(() => {
    // connectDB already logged clear troubleshooting instructions
  });

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});
