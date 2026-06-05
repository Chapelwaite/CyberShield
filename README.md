<div align="center">

# 🛡️ CyberShield

### Smart spam and abuse protection for modern web forms.

Stop spam before it reaches your inbox. CyberShield protects contact forms, SMS forms,
registration forms, and lead forms from spam, repeated phone numbers, suspicious IPs,
abusive words, and automated attacks using **API-key protection** and **smart scoring**.

[![License: MIT](https://img.shields.io/badge/License-MIT-22d3ee.svg)](./LICENSE)
![React](https://img.shields.io/badge/React-18-61dafb)
![Vite](https://img.shields.io/badge/Vite-5-646cff)
![Node](https://img.shields.io/badge/Node-18+-339933)
![Express](https://img.shields.io/badge/Express-4-000000)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Prisma](https://img.shields.io/badge/Prisma-5-2d3748)

</div>

---

## 📸 Screenshots

> Add your own screenshots to the [`screenshots/`](./screenshots) folder.

| Dashboard | Logs | Landing |
| --- | --- | --- |
| `screenshots/dashboard.png` | `screenshots/logs.png` | `screenshots/landing.png` |

---

## 📖 Description

**CyberShield** is a SaaS-style anti-spam and abuse-defense dashboard. Developers register,
create *protected forms*, and receive a unique API key per form. Their website then forwards
every form submission to CyberShield's public protection endpoint. CyberShield runs each
submission through a transparent **spam-scoring engine** (blocklists, allowlists, rate/repeat
detection, and content heuristics), decides whether to **allow**, **flag as suspicious**, or
**block** it, logs everything, and surfaces analytics, searchable logs, and CSV export in a
clean dark dashboard.

It is built to feel like a real product — not a demo — and to be a strong portfolio piece for
junior web-developer / cybersecurity roles.

---

## ✨ Features

- 🔑 **API-key protected forms** — every form gets a `cs_live_…` key; submissions are authenticated per form.
- 🧠 **Spam score detection** — transparent rule-based scoring (0–100+) with human-readable reasons.
- 🌐 **IP, email & phone tracking** — repeated-submission and velocity detection per IP / phone / email.
- 🚫 **Blocklist & ✅ allowlist** — block bad IPs/emails/phones/words; allowlist trusted values (overrides blocklist unless score is extreme).
- 📜 **Real-time request logs** — searchable, filterable, paginated logs with full payload inspection.
- 📊 **Analytics dashboard** — submissions per day, blocked vs allowed, spam-score distribution, top offenders.
- 📤 **CSV export** — one-click export of filtered logs.
- 🧪 **In-dashboard test request** — fire test submissions and see live scoring results.
- 🛠️ **Developer-friendly REST API** — documented with Swagger / OpenAPI at `/api/docs`.
- 🔒 **Security baked in** — bcrypt password hashing, JWT auth, Helmet, CORS, rate limiting, input validation, owner-scoped data access.

---

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| ORM | Prisma |
| Auth | JWT + bcrypt |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit |
| API docs | Swagger UI / OpenAPI |
| CSV | Custom CSV generator (`csv.service.js`) |
| Tooling | ESLint, Prettier, Docker Compose |

---

## 🏗️ Architecture

```
                ┌──────────────────────────┐
   Your website │  <form> submission        │
   ─────────────►  POST /api/protect/submit │  header: x-api-key: cs_live_…
                └────────────┬─────────────┘
                             │
              ┌──────────────▼───────────────┐
              │  Express API (server/)        │
              │  • apiKey middleware          │
              │  • spamDetection.service      │  ← scoring engine
              │  • Prisma ORM                 │
              └──────────────┬───────────────┘
                             │
                   ┌─────────▼─────────┐
                   │  PostgreSQL        │
                   │  users, forms,     │
                   │  submissions,      │
                   │  block/allow lists │
                   └─────────▲─────────┘
                             │ JWT-protected REST API
              ┌──────────────┴───────────────┐
              │  React + Vite dashboard       │
              │  (client/) — Tailwind UI      │
              └──────────────────────────────┘
```

The repo is a simple two-app monorepo — no microservices, no external paid services.

```
cybershield/
├── README.md
├── LICENSE
├── docker-compose.yml        # PostgreSQL
├── screenshots/
├── client/                   # React + Vite frontend
└── server/                   # Express + Prisma backend
```

---

## 🔐 Environment Variables

### Backend — `server/.env`

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cybershield"
JWT_SECRET="change_this_secret"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

### Frontend — `client/.env`

```env
VITE_API_URL="http://localhost:5000/api"
```

Copy the provided examples and adjust:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

---

## 🚀 Installation & Run

**Prerequisites:** Node.js 18+, Docker (for PostgreSQL), npm.

### 1) Database (PostgreSQL via Docker)

```bash
docker compose up -d
```

### 2) Backend

```bash
cd server
npm install
cp .env.example .env          # then edit if needed
npx prisma migrate dev        # creates tables
npx prisma db seed            # demo user + forms + 30+ submissions
npm run dev                   # http://localhost:5000  (docs: /api/docs)
```

### 3) Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev                   # http://localhost:5173
```

---

## 🧬 Prisma Commands

```bash
npx prisma migrate dev        # create & apply a migration in dev
npx prisma db seed            # run prisma/seed.js
npx prisma studio             # browse the database in the browser
npx prisma generate           # regenerate the Prisma client
npm run prisma:migrate        # alias for migrate dev
npm run prisma:seed           # alias for db seed
```

---

## 📡 API Examples

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"John Doe","email":"john@example.com","password":"password123"}'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@cybershield.dev","password":"password123"}'
# → { "token": "...", "user": { ... } }
```

### Protect a submission (public, API-key authenticated)

```bash
curl -X POST http://localhost:5000/api/protect/submit \
  -H "Content-Type: application/json" \
  -H "x-api-key: cs_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+995555123456",
    "message": "Hello, I want more information."
  }'
# → { "status": "ALLOWED", "spamScore": 10, "reasons": ["Normal submission"], "submissionId": "..." }
```

Full interactive docs: **http://localhost:5000/api/docs**

---

## 👤 Demo Account

After seeding:

```
Email:    demo@cybershield.dev
Password: password123
```

Comes with 2 protected forms (Contact Form, SMS Lead Form), example block/allow list
items, and 30+ submissions across all statuses so the charts are populated immediately.

---

## 🗂️ Folder Structure

```
client/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── api/            axios.js, authApi.js, formsApi.js, logsApi.js, listApi.js, dashboardApi.js
    ├── components/
    │   ├── layout/     Layout, Sidebar, Topbar
    │   ├── ui/         Button, Input, Textarea, Select, Modal, ConfirmDialog, Toast,
    │   │               Badge, StatCard, ChartCard, EmptyState, LoadingSpinner, ProtectedRoute
    │   ├── dashboard/  charts
    │   └── tables/     DataTable
    ├── context/        AuthContext.jsx
    ├── hooks/          useAuth.js, useDebounce.js
    ├── pages/          Landing, Login, Register, Dashboard, Forms, FormEditor,
    │                   Logs, Blocklist, Allowlist, TestRequest, Settings, NotFound
    ├── utils/          formatDate.js, statusColor.js
    ├── App.jsx
    ├── main.jsx
    └── index.css

server/
├── prisma/            schema.prisma, seed.js
└── src/
    ├── config/        env.js, prisma.js
    ├── middleware/     authMiddleware, errorHandler, validateRequest, apiKeyMiddleware, rateLimitMiddleware
    ├── routes/        auth, user, forms, submissions, lists, dashboard
    ├── controllers/   one per route group
    ├── services/      auth, spamDetection, apiKey, csv, analytics
    ├── utils/         generateApiKey, hash, normalize, asyncHandler
    ├── docs/          swagger.js
    ├── app.js
    └── server.js
```

---

## 🧮 How the Spam Score Works

Each submission starts at score `0`. The engine adds points for risk signals and subtracts
for trust signals, then maps the final score to a status:

| Score | Status |
| --- | --- |
| `< 40` | ✅ **ALLOWED** |
| `40 – 69` | ⚠️ **SUSPICIOUS** |
| `>= 70` | 🚫 **BLOCKED** |

A hard blocklist match (IP/email/phone) always forces **BLOCKED**. Allowlist matches subtract
points but cannot rescue an extremely high score. Every decision ships with human-readable
`reasons` so nothing is a black box. See [`server/src/services/spamDetection.service.js`](./server/src/services/spamDetection.service.js).

---

## 🔮 Future Improvements

- 📨 Telegram & email alerts on blocked submissions
- 🔗 Webhook integrations
- 🤖 AI-based spam detection
- 👥 Team accounts & roles
- 💳 Multi-tenant billing
- ⚡ Production Redis-backed rate limiting
- 🌍 GeoIP detection
- 🖐️ Device fingerprinting

---

## 📝 CV Bullet

> Built **CyberShield**, a full-stack anti-spam protection platform using React, Vite,
> Tailwind CSS, Express.js, PostgreSQL, Prisma, JWT authentication, API-key protected
> endpoints, rate limiting, spam scoring, request logging, analytics dashboards, and CSV export.

---

## 🤝 Contributing & Commit Convention

Suggested first commit:

```bash
git add .
git commit -m "feat: initial CyberShield full-stack anti-spam dashboard"
```

---

## 📄 License

[MIT](./LICENSE) © 2026 CyberShield
