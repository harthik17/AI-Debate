/**
 * Express App Configuration
 * -----------------------------------------------------------
 * Sets up shared middleware (security, CORS, rate limit, JSON parsing, logging),
 * exposes `/health`, mounts all `/api/*` feature routes, and ends with 404 +
 * global error handling.
 *
 * Request flow:
 *   HTTP request -> middleware -> /api/<feature> route -> controller -> AI / DB
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const debateRoutes = require('./routes/debate.routes');
const fallacyRoutes = require('./routes/fallacy.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const topicRoutes = require('./routes/topic.routes');
const userRoutes = require('./routes/user.routes');
const quizRoutes = require('./routes/quiz.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

// Trust Vercel / reverse-proxy headers so rate limiting reads real client IPs
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));

// CORS — supports comma-separated CLIENT_URL origins (strips trailing slashes)
const allowedOrigins = new Set(
  [
    ...(process.env.CLIENT_URL || '').split(','),
    'http://localhost:5173',
    'http://localhost:3000',
  ]
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header (curl, server-to-server, health checks)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (
      allowedOrigins.has(normalized) ||
      (process.env.ALLOW_VERCEL_PREVIEWS === 'true' && normalized.endsWith('.vercel.app'))
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Root check
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    service: 'AI Debate Partner API',
    health: '/health',
    version: '1.0.0',
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'AI Debate Partner API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/debates', debateRoutes);
app.use('/api/fallacies', fallacyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/users', userRoutes);
app.use('/api/quiz', quizRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

module.exports = app;
