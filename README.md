# 🛡️ PhishGuard — AI Phishing Detection Platform

A full-stack MERN application that detects phishing threats in URLs and emails using rule-based analysis + Google Safe Browsing + VirusTotal APIs.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js, Tailwind CSS, Framer Motion, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| APIs | Google Safe Browsing v4, VirusTotal v3 |

---

## 📁 Project Structure

```
phishguard/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Profile
│   │   ├── scanController.js      # URL + Email scanning logic
│   │   └── adminController.js     # Admin management
│   ├── middleware/
│   │   ├── auth.js                # JWT protect + adminOnly
│   │   └── errorHandler.js        # Global error handler
│   ├── models/
│   │   ├── User.js                # User schema
│   │   ├── ScanHistory.js         # Scan records
│   │   └── Report.js              # Generated reports
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── scanRoutes.js
│   │   └── adminRoutes.js
│   ├── server.js                  # Express entry point
│   ├── seed.js                    # Creates admin account
│   ├── .env.example               # Environment variables template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── layout/Layout.jsx  # Sidebar navigation
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx  # Charts + stats
    │   │   ├── ScannerPage.jsx    # URL + email scanner
    │   │   ├── HistoryPage.jsx    # Paginated history
    │   │   └── AdminPage.jsx      # Admin panel
    │   ├── utils/
    │   │   └── api.js             # Axios instance
    │   ├── App.jsx                # Routes
    │   ├── main.jsx
    │   └── index.css              # Tailwind + custom styles
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- API keys (optional but recommended)

---

### Step 1 — Clone & Install

```bash
# Backend
cd phishguard/backend
npm install

# Frontend
cd phishguard/frontend
npm install
```

---

### Step 2 — Configure Environment

```bash
# Copy the example env file
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/phishguard

# Change this to a long random string!
JWT_SECRET=your_super_secret_key_here_make_it_long

# Get from: https://console.cloud.google.com
GOOGLE_SAFE_BROWSING_API_KEY=your_key_here

# Get from: https://www.virustotal.com/gui/my-apikey
VIRUSTOTAL_API_KEY=your_key_here

NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> **Note:** The app works without API keys using rule-based detection only.

---

### Step 3 — Seed Admin Account

```bash
cd backend
node seed.js
```

Admin credentials: `admin@phishguard.com` / `admin123456`

---

### Step 4 — Start the App

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open: **http://localhost:5173**

---

## 🔑 Getting Free API Keys

### Google Safe Browsing API
1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable "Safe Browsing API"
4. Go to Credentials → Create API Key
5. Paste in `.env` as `GOOGLE_SAFE_BROWSING_API_KEY`

### VirusTotal API
1. Register at https://www.virustotal.com
2. Go to your profile → API Key
3. Copy the key into `.env` as `VIRUSTOTAL_API_KEY`
4. Free tier: 4 lookups/minute

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current user |

### Scan
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/scan/url` | Scan a URL |
| POST | `/api/scan/email` | Analyze email content |
| GET | `/api/scan/history` | Get scan history |
| GET | `/api/scan/stats` | Get user statistics |

### Admin (admin role only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/stats` | System-wide stats |
| GET | `/api/admin/scans` | All scan records |
| PUT | `/api/admin/users/:id/toggle` | Activate/deactivate user |
| POST | `/api/admin/reports/generate` | Generate report |

---

## 🔍 How Phishing Detection Works

### URL Analysis
1. **Protocol check** — HTTP flagged as insecure (+25 pts)
2. **Pattern matching** — Regex against known phishing patterns
3. **Brand impersonation** — Detects paypal, google, amazon spoofing
4. **IP address URLs** — Flags raw IP-based URLs
5. **Google Safe Browsing** — Real-time threat check
6. **VirusTotal** — 70+ antivirus engine consensus

### Email Analysis
1. **Keyword detection** — 20+ phishing phrases
2. **Urgency language** — "act now", "immediately", etc.
3. **Link count** — Excessive links flagged
4. **Generic greetings** — "Dear Customer" patterns
5. **Monetary mentions** — Large sum requests

### Risk Score
| Score | Level | Result |
|-------|-------|--------|
| 0–14 | Low | Safe |
| 15–49 | Medium | Suspicious |
| 50–74 | High | Suspicious |
| 75–100 | Critical | Malicious |

---

## 🎯 Features

- **User Auth** — Register, Login, JWT sessions
- **URL Scanner** — Full API + rule-based analysis
- **Email Analyzer** — NLP-style keyword detection
- **Risk Dashboard** — Pie charts, bar charts, stats
- **Scan History** — Paginated, filterable table
- **Admin Panel** — User management, system stats, reports
- **Rate Limiting** — 100 req/15min globally, 20/min for scans
- **Dark UI** — Cybersecurity-themed design

---

## 🏆 Resume Points

- Built full-stack MERN application with REST API
- Integrated Google Safe Browsing and VirusTotal APIs
- Implemented JWT authentication with bcrypt password hashing
- Designed MongoDB schema with indexing for performance
- Created admin dashboard with role-based access control
- Applied rate limiting and input validation for security
- Built responsive UI with React, Tailwind CSS, Framer Motion

---

## 📄 License
MIT — Free to use for learning and portfolio projects.
