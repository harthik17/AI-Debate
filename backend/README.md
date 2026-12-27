# AI Debate Partner — Backend

Node.js + Express + MongoDB Atlas API, structured to run both **locally** (with Socket.io) and as a **Vercel Serverless Function** (`api/index.js`).

## Folder Structure

```text
backend/
├── api/
│   └── index.js          # Vercel serverless entry point (wraps src/app.js)
├── server.js             # Local dev entry point (HTTP + Socket.io)
├── vercel.json           # Routes all paths to /api/index.js (maxDuration: 60s)
├── .vercelignore         # Keeps .env, .data/, and node_modules out of uploads
├── .env.example          # Required environment variable template
└── src/
    ├── app.js            # Express middleware, CORS, /health, and /api/* mounts
    ├── database/         # Reusable MongoDB connection helper (connection.js)
    ├── middleware/       # JWT auth & global error handler
    ├── routes/           # Route definitions per feature
    ├── controllers/      # Business logic per feature
    ├── models/           # Mongoose schemas (9 active collections)
    ├── services/         # Quiz + catalog seeding services
    ├── data/             # Built-in quiz seed bank (104 questions)
    ├── ai/               # Gemini service & fallacy detector
    └── sockets/          # Socket.io handler (used in local server.js)
```

## Local Development

```bash
npm install
cp .env.example .env   # Fill in MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npm run dev            # Runs http://localhost:5000
```

## Vercel Deployment

See [../VERCEL_DEPLOY.md](../VERCEL_DEPLOY.md) for step-by-step setup.
