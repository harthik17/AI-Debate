# Deploying Frontend & Backend to Vercel

This project is separated into two independent Vercel-ready folders:

- **`backend/`** — Express + MongoDB Atlas API running as a Vercel Serverless Function (`backend/api/index.js`).
- **`frontend/`** — React + Vite + TypeScript SPA built to `dist/`.

Deploy **Backend first**, copy its live URL, then deploy **Frontend**.

---

## Before You Start (MongoDB Atlas)

In MongoDB Atlas → **Network Access**, make sure **`0.0.0.0/0`** (Allow Access from Anywhere) is enabled so Vercel's dynamic serverless IPs can connect.

---

## Project 1: Deploy Backend (`backend/`)

1. Go to **Vercel → Add New → Project** and import your Git repository.
2. Set **Root Directory** to `backend`.
3. Settings:
   - **Framework Preset:** `Other`
   - **Install Command:** `npm install --omit=dev` *(skips `mongodb-memory-server` & `nodemon` so the build stays small and fast)*
   - **Build Command:** *(leave empty)*
   - **Output Directory:** *(leave empty)*
4. Add **Environment Variables** in Vercel:
   | Key | Value |
   |---|---|
   | `MONGODB_URI` | Your Atlas connection string (with `/ai-debate-partner` db name) |
   | `JWT_SECRET` | A long random secret string |
   | `JWT_EXPIRES_IN` | `7d` |
   | `GEMINI_API_KEY` | Your Google Gemini API key |
   | `HUGGINGFACE_API_KEY` | *(Optional)* Your Hugging Face token |
   | `CLIENT_URL` | Your frontend Vercel URL (update after deploying Project 2; no trailing slash) |
   | `ALLOW_VERCEL_PREVIEWS` | `true` *(optional — allows `*.vercel.app` preview links)* |
   | `NODE_ENV` | `production` |
5. Click **Deploy**. Verify:
   - `https://<your-backend>.vercel.app/` returns `{ "status": "OK", ... }`
   - `https://<your-backend>.vercel.app/health` returns `{ "status": "OK", ... }`
   - `https://<your-backend>.vercel.app/api/topics` returns `12` topics from Atlas

> **Note on Socket.io:** Vercel serverless functions do not hold long-lived WebSocket connections. All debate, voice, AI-vs-AI, quiz, auth, and analytics flows in this app already run over REST APIs and work fully on Vercel. (`server.js` + `socket.handler.js` remain available for local dev or persistent Node hosts like Render/Railway.)

---

## Project 2: Deploy Frontend (`frontend/`)

1. Go to **Vercel → Add New → Project** and import the same repository.
2. Set **Root Directory** to `frontend`.
3. Settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variables** in Vercel:
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://<your-backend>.vercel.app` *(no trailing slash needed)* |
   | `VITE_SOCKET_URL` | `https://<your-backend>.vercel.app` *(kept for compatibility)* |
5. Click **Deploy**.
6. Go back to **Project 1 (Backend) → Settings → Environment Variables**, update `CLIENT_URL` to your final frontend URL (`https://<your-frontend>.vercel.app`), and **Redeploy** the backend so CORS allows it.

---

## Local Development (Unchanged)

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

*(Other folders in this repo such as `android-app/`, `PDD/`, and `PDD-APP/` are separate mobile/testing projects and are ignored when you set the Vercel Root Directory to `backend` or `frontend`.)*
