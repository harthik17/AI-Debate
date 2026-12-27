# AI Debate Partner — Frontend

React + Vite + TypeScript + Tailwind CSS web app, configured to deploy cleanly to **Vercel**.

## Folder Structure

```text
frontend/
├── public/               # Static assets & favicon
├── vercel.json           # SPA rewrite rules + immutable /assets cache headers
├── .vercelignore         # Keeps .env and node_modules out of uploads
├── .env.example          # VITE_API_URL / VITE_SOCKET_URL template
├── vite.config.ts        # Dev server (port 5173) + proxy to localhost:5000
└── src/
    ├── main.tsx          # Entry point (Router, React Query, Toasts)
    ├── App.tsx           # Route map + ProtectedRoute guards
    ├── api/axios.ts      # Shared Axios client (JWT header + 401 redirect)
    ├── constants/        # API URL, AI personas, muted matte palette tokens
    ├── store/            # Zustand auth & debate stores
    ├── services/         # One typed API module per backend feature
    ├── pages/            # One component per route
    ├── components/       # Reusable UI (animations, debate, hero, learn, voice)
    ├── styles/globals.css # Matte pastel futuristic design tokens & classes
    └── types/            # Shared TypeScript interfaces
```

## Local Development

```bash
npm install
cp .env.example .env   # Defaults to http://localhost:5000
npm run dev            # Runs http://localhost:5173
```

## Production Build

```bash
npm run build          # Runs tsc -b && vite build -> dist/
```

## Vercel Deployment

See [../VERCEL_DEPLOY.md](../VERCEL_DEPLOY.md) for step-by-step setup.
