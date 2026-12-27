# Architecture Guide

A plain-English map of how **AI Debate Partner** works, where everything lives, and where to make changes.

---

## 1. The Big Picture

The app has two parts running side by side:

- **`frontend/`** — React + Vite + TypeScript UI running on `http://localhost:5173`.
- **`backend/`** — Node.js + Express + Socket.io API running on `http://localhost:5000`.

Every user action follows one simple path:

```mermaid
flowchart LR
  UI["React Page\n(frontend/src/pages)"] --> Comp["Reusable Components\n(frontend/src/components)"]
  UI --> Svc["API Service\n(frontend/src/services)"]
  Svc --> Axios["axios.ts\n(adds JWT token)"]
  Axios --> Route["Express Route\n(backend/src/routes)"]
  Route --> Auth["protect middleware\n(checks JWT)"]
  Auth --> Ctrl["Controller\n(backend/src/controllers)"]
  Ctrl --> AI["AI Helpers\n(gemini.service + fallacy.detector)"]
  Ctrl --> DB["MongoDB Models\n(backend/src/models)"]
```

*(Public endpoints like `/api/fallacies/analyze`, `/api/topics`, and `/api/users/leaderboard` skip the `protect` step.)*

---

## 2. Backend Map (`backend/`)

```text
backend/
├── server.js                    # Starts HTTP server, attaches Socket.io, connects MongoDB, seeds quizzes
└── src/
    ├── app.js                   # Express middleware (CORS, helmet, rate limit) + mounts all /api/* routes
    ├── database/
    │   └── connection.js        # Connects to MONGO_URI / MONGODB_URI (MongoDB Atlas)
    ├── middleware/
    │   ├── auth.middleware.js   # protect (verifies JWT), restrictTo (role gate, unused), generateToken
    │   └── error.middleware.js  # Turns Mongoose errors into clean JSON responses
    ├── routes/                  # One small file per feature mapping URLs → controller functions
    │   ├── auth.routes.js       # /api/auth/*
    │   ├── debate.routes.js     # /api/debates/*
    │   ├── fallacy.routes.js    # /api/fallacies/*
    │   ├── quiz.routes.js       # /api/quiz/*
    │   ├── analytics.routes.js  # /api/analytics/*
    │   ├── topic.routes.js      # /api/topics/*
    │   └── user.routes.js       # /api/users/*
    ├── controllers/             # Main business logic for each route group
    │   ├── auth.controller.js
    │   ├── debate.controller.js # Start/send/end debate, scoring, topic generator, AI vs AI, rewrite check
    │   ├── fallacy.controller.js
    │   ├── quiz.controller.js
    │   ├── analytics.controller.js
    │   ├── topic.controller.js  # Built-in curated topic list (works without DB)
    │   └── user.controller.js   # Profile + public XP leaderboard
    ├── ai/
    │   ├── gemini.service.js    # Google Gemini prompts + automatic model fallback + JSON parser
    │   └── fallacy.detector.js  # Fast regex rules + optional Hugging Face zero-shot classification
    ├── services/
    │   ├── quiz.service.js      # Quiz selection, grading, weakness tracking, startup seeding
    │   └── catalog.service.js   # Seeds default topics & fallacies into MongoDB (non-destructive)
    ├── data/
    │   └── quizQuestions.seed.js # Built-in bank of quiz questions seeded into MongoDB
    ├── sockets/
    │   └── socket.handler.js    # Optional real-time Socket.io events (auth uses same JWT)
    └── models/                  # MongoDB schemas (Mongoose)
        ├── User.model.js
        ├── Debate.model.js
        ├── DebateMessage.model.js
        ├── Analytics.model.js
        ├── QuizQuestion.model.js
        ├── QuizResult.model.js
        ├── UserQuizHistory.model.js
        ├── Fallacy.model.js     # Active fallacy catalog + detection counts
        └── Topic.model.js       # Active debate topic catalog
```

---

## 3. Frontend Map (`frontend/src/`)

```text
frontend/src/
├── main.tsx                     # App entry: React Query, Router, styles, toasts
├── App.tsx                      # All URL routes + ProtectedRoute guards + Navbar visibility
├── styles/globals.css           # Matte pastel futuristic theme tokens, glass cards, buttons, grid
├── constants/index.ts           # API/Socket URLs, AI personalities, muted tier/fallacy/difficulty colors
├── types/                       # Shared TypeScript interfaces (`index.ts`, `speech.d.ts`)
├── api/axios.ts                 # Single Axios client (attaches JWT, redirects to /login on 401)
├── store/
│   ├── authStore.ts             # Logged-in user + JWT token (persisted in localStorage)
│   └── debateStore.ts           # Active text debate state, messages, scores, timer
├── services/                    # Thin functions wrapping API calls (one file per backend feature)
│   ├── auth.service.ts
│   ├── debate.service.ts
│   ├── fallacy.service.ts
│   ├── topic.service.ts
│   ├── quiz.service.ts
│   └── analytics.service.ts
├── routes/ProtectedRoute.tsx    # Redirects logged-out users to /login
├── pages/                       # One component per route (kept focused and readable)
│   ├── LandingPage.tsx          # Public homepage composed from components/hero/*
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx   # Two-step token request + password reset flow
│   ├── DashboardPage.tsx
│   ├── DebatePage.tsx           # Text debate (reuses components/debate/*)
│   ├── DebateHistoryPage.tsx    # Paginated list of past debates with replay links
│   ├── VoiceDebatePage.tsx      # Speech-to-text / TTS debate (reuses DebateSummaryScreen + VoiceVisuals)
│   ├── AiVsAiPage.tsx
│   ├── TopicGeneratorPage.tsx
│   ├── DebateReplayPage.tsx
│   ├── LearnPage.tsx            # Fallacy library + tabs (reuses components/learn/*)
│   ├── AnalyticsPage.tsx
│   └── ProfilePage.tsx
└── components/
    ├── animations/              # GradientOrbs (ambient mist + orbital rings), ParticleField
    ├── common/                  # LoadingScreen, AnimatedCounter, SectionReveal
    ├── layout/                  # Navbar, Footer
    ├── hero/                    # Landing page sections (Hero, Trust, Demo, HowItWorks, Features, Pricing, CTA)
    ├── fallacies/               # FallacyShowcase (landing page expandable cards)
    ├── debate/                  # ArgumentStrengthMeter, FallacyPanel, MessageBubble, DebateSummaryScreen
    ├── learn/                   # FlashcardGrid, QuizSection, QuizHistory
    └── voice/                   # VoiceVisuals (Waveform + AISpeakingAvatar)
```

---

## 4. API Endpoints Cheat Sheet

| Group | Method & Path | Auth | Purpose |
|---|---|---|---|
| **Health** | `GET /health` | Public | Quick check that the backend is up |
| **Auth** | `POST /api/auth/register` | Public | Create account, returns JWT |
| | `POST /api/auth/login` | Public | Sign in, returns JWT |
| | `POST /api/auth/forgot-password` | Public | Start password reset |
| | `POST /api/auth/reset-password` | Public | Finish password reset |
| | `GET /api/auth/me` | JWT | Current logged-in user |
| | `PUT /api/auth/profile` | JWT | Update username / bio |
| | `POST /api/auth/logout` | JWT | Server logout confirmation |
| **Debates** | `POST /api/debates/start` | JWT | Start debate + opening AI turn |
| | `POST /api/debates/message` | JWT | Send turn, detect fallacies, get AI reply |
| | `POST /api/debates/end` | JWT | End debate, get summary + XP |
| | `GET /api/debates/history` | JWT | Paginated list of past debates |
| | `GET /api/debates/:id` | JWT | Single debate + replay timeline |
| | `POST /api/debates/score-argument` | JWT | Score an argument's strength |
| | `POST /api/debates/generate-topic` | JWT | Generate topic with pro/con notes |
| | `POST /api/debates/ai-vs-ai` | JWT | Simulate two AIs debating a topic |
| | `POST /api/debates/try-again` | JWT | Compare original vs rewritten argument |
| **Fallacies** | `POST /api/fallacies/analyze` | Public | Analyze text (landing page demo) |
| | `GET /api/fallacies/library` | Public | Fallacy definitions & examples |
| **Quiz** | `GET /api/quiz/questions` | JWT | Randomized quiz questions |
| | `POST /api/quiz/result` | JWT | Submit answers, get score & XP |
| | `GET /api/quiz/weakness-based` | JWT | Questions targeting weak categories |
| | `GET /api/quiz/history` | JWT | Past quiz attempts |
| | `GET /api/quiz/stats` | JWT | Aggregate quiz metrics |
| | `POST /api/quiz/generate` | JWT | Expand question pool via AI |
| **Analytics** | `GET /api/analytics/user` | JWT | Full dashboard & charts payload |
| **Topics** | `GET /api/topics` | Public | Curated topics (filter by query params) |
| **Users** | `GET /api/users/profile` | JWT | Profile + 5 recent debates |
| | `GET /api/users/leaderboard` | Public | Top 20 active users by XP |

---

## 5. Quick Lookup — "Where do I change X?"

| Goal | File to edit |
|---|---|
| Colors, fonts, glass cards, buttons | `frontend/src/styles/globals.css` & `frontend/tailwind.config.js` |
| Add a new page URL | `frontend/src/App.tsx` (and `Navbar.tsx` if linked) |
| Change API base URL or token handling | `frontend/src/api/axios.ts` & `frontend/.env` |
| Edit AI debate personality or prompts | `backend/src/ai/gemini.service.js` |
| Add/tune regex fallacy rules | `backend/src/ai/fallacy.detector.js` |
| Edit post-debate scorecard UI (text & voice) | `frontend/src/components/debate/DebateSummaryScreen.tsx` |
| Edit quiz setup, scoring screen, or history | `frontend/src/components/learn/QuizSection.tsx` / `QuizHistory.tsx` |
| Edit curated topic list | `backend/src/controllers/topic.controller.js` |
| Change database connection behavior | `backend/src/database/connection.js` & `backend/.env` |

---

## 6. Running Without MongoDB

The backend starts even if `MONGODB_URI` is unreachable. Public features that don't query MongoDB (landing page, live fallacy demo, fallacy library, topic list, health check) keep working, while auth, saved debates, quizzes, and analytics require a reachable MongoDB Atlas cluster or local MongoDB instance.
