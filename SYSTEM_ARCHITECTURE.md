# EntropyCrack System Architecture Diagram

## Complete System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                     USER BROWSER                             │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐  │
│  │         React Dashboard (localhost:5173)              │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │              NAVBAR (Fixed)                     │ │  │
│  │  │  Logo   Search   🔔  🌙  👤                      │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │ SIDEBAR         │       MAIN CONTENT            │  │  │
│  │  │                 │                               │  │  │
│  │  │ Dashboard       │  ┌─────────────────────────┐ │  │  │
│  │  │ ▸ Generator     │  │  Dashboard Page:        │ │  │  │
│  │  │ ▸ Breach Chk    │  │  - Stats Cards          │ │  │  │
│  │  │ ▸ Strength      │  │  - Quick Tools          │ │  │  │
│  │  │ ▸ Dict Attack   │  │  - Recent Activity      │ │  │  │
│  │  │                 │  │  - Features             │ │  │  │
│  │  │ Analysis        │  └─────────────────────────┘ │  │  │
│  │  │ ▸ History       │                               │  │  │
│  │  │ ▸ Quiz          │  Other Pages:                │  │  │
│  │  │ ▸ Age Calc      │  - Tool Pages               │  │  │
│  │  │ ▸ Batch         │  - Settings                 │  │  │
│  │  │ ▸ Reports       │  - Reports                  │  │  │
│  │  │ ▸ Viz           │                               │  │  │
│  │  │                 │  Dynamic Content             │  │  │
│  │  │ Account         │  (Switches on Navigation)    │  │  │
│  │  │ ▸ Settings      │                               │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │                                                        │  │
│  │  Tech Stack:                                         │  │
│  │  • React 18 (UI)                                     │  │
│  │  • React Router (Navigation)                         │  │
│  │  • Framer Motion (Animations)                        │  │
│  │  • Tailwind CSS (Styling)                            │  │
│  │  • Lucide React (Icons)                              │  │
│  │  • Axios (HTTP)                                      │  │
│  │  • Vite (Build)                                      │  │
│  └────────────────────────────────────────────────────┘  │
│                                                           │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  API Calls (Axios Proxy)                            │ │
│  │  ├─ POST /analyze       → Password analysis        │ │
│  │  ├─ POST /crack         → Attack simulation        │ │
│  │  ├─ POST /generate      → Password generation     │ │
│  │  ├─ GET  /history       → Session history         │ │
│  │  ├─ POST /compare       → Compare passwords       │ │
│  │  └─ ...more endpoints...                            │ │
│  └──────────────────────────────────────────────────────┘ │
│                          │                                 │
└──────────────────────────┼─────────────────────────────────┘
                           │ HTTP/JSON
                           ↓
┌──────────────────────────────────────────────────────────────┐
│              Flask Backend (localhost:5000)                  │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Flask Application (app.py)                    │ │
│  │                                                        │ │
│  │  @app.post('/analyze')                               │ │
│  │  ├─ evaluate_strength(password)                       │ │
│  │  ├─ calculate_entropy(password)                       │ │
│  │  ├─ check_leaked(password)                            │ │
│  │  │  └─ check_hibp_breach(password) [HIBP API]        │ │
│  │  └─ return {score, label, entropy, leaked_check}    │ │
│  │                                                        │ │
│  │  @app.post('/crack')                                 │ │
│  │  ├─ dictionary_attack(...)                            │ │
│  │  ├─ brute_force_simulation(...)                       │ │
│  │  └─ return {results, time_estimates, recommendations}│ │
│  │                                                        │ │
│  │  @app.post('/generate')                              │ │
│  │  ├─ generate_password(...)                            │ │
│  │  ├─ evaluate_strength(password)                       │ │
│  │  └─ return {password, score, entropy}                │ │
│  │                                                        │ │
│  │  @app.get('/history')                                │ │
│  │  └─ return session['history']                         │ │
│  │                                                        │ │
│  │  ... 10+ more endpoints ...                          │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Password Analysis Functions                  │ │
│  │                                                        │ │
│  │  • sha256_hash()          - SHA-256 hashing          │ │
│  │  • bcrypt_hash()          - Bcrypt hashing           │ │
│  │  • calculate_entropy()    - Entropy calculation      │ │
│  │  • evaluate_strength()    - Strength scoring         │ │
│  │  • generate_password()    - Generation logic         │ │
│  │  • check_hibp_breach()    - HIBP API integration     │ │
│  │  • dictionary_attack()    - Word list attacks        │ │
│  │  • brute_force_simulation() - Brute force attacks    │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         External API Integration                     │ │
│  │                                                        │ │
│  │  HIBP (Have I Been Pwned)                            │ │
│  │  └─ https://api.pwnedpasswords.com/range/{hash}      │ │
│  │     (K-anonymity: only first 5 chars of hash sent)   │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Tech Stack:                                                │
│  • Flask (Framework)                                       │ │
│  • Python 3.8+ (Language)                                  │ │
│  • Bcrypt (Password hashing)                               │ │
│  • Requests (HTTP client for HIBP)                         │ │
│  • Gunicorn (Production server)                            │ │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Data Flow Example

### Password Analysis Flow
```
User enters password in BreachChecker
              ↓
Frontend sends POST /analyze with password
              ↓
Backend receives request
              ↓
Flask processes:
  1. evaluate_strength(password) → Score calculation
  2. calculate_entropy(password) → Entropy bits
  3. check_leaked(password) → HIBP check
              ↓
HIBP API call (if enabled):
  - SHA-1 hash password
  - Send first 5 chars to HIBP
  - Compare response with full hash
  - Return breach count
              ↓
Backend returns JSON response:
  {
    score: 85,
    label: "Strong",
    entropy: 68.5,
    leaked_check: {
      is_leaked: false,
      message: "Password safe",
      source: "HIBP API"
    }
  }
              ↓
Frontend receives response
              ↓
React state updated
              ↓
Component re-renders with results
              ↓
User sees analysis on screen
```

## Component Interaction Flow

```
App.jsx (Router Setup)
  │
  ├─ Navbar
  │   ├─ Logo & Search
  │   ├─ Theme Toggle
  │   ├─ Notifications Dropdown
  │   └─ Profile Dropdown
  │
  ├─ Sidebar
  │   ├─ Menu Items Array
  │   ├─ Active Highlighting
  │   └─ Tooltips (collapsed)
  │
  └─ Main Content (Route Based)
      ├─ Dashboard Page (/)
      │   ├─ Stats Cards
      │   ├─ Quick Tools
      │   ├─ Recent Activity
      │   └─ Features
      │
      ├─ PasswordGenerator (/generator)
      │   ├─ Input Options
      │   ├─ Generate Button
      │   └─ Results Display
      │
      ├─ BreachChecker (/breach-checker)
      │   ├─ Password Input
      │   ├─ Check Button
      │   └─ Status Display
      │
      ├─ StrengthAnalyzer (/strength-analyzer)
      │   ├─ Input Field
      │   ├─ Analyze Button
      │   └─ Detailed Feedback
      │
      └─ Other Pages (14 total)
          └─ Similar structure
```

## State Management

```
App Level State:
├─ sidebarOpen (boolean)
├─ theme (string: 'dark' | 'light')
└─ (Can be expanded with Zustand/Redux)

Component Level State:
├─ Dashboard
│   ├─ Selected Tab
│   └─ Filter State
│
├─ PasswordGenerator
│   ├─ Password (string)
│   ├─ Options (object)
│   ├─ Result (object)
│   └─ Loading (boolean)
│
├─ BreachChecker
│   ├─ Password (string)
│   ├─ Result (object)
│   └─ Loading (boolean)
│
└─ StrengthAnalyzer
    ├─ Password (string)
    ├─ Result (object)
    └─ Loading (boolean)
```

## Build & Deploy Architecture

```
Development Setup
├─ Frontend
│  ├─ npm install → Install dependencies
│  ├─ npm run dev → Vite dev server (5173)
│  └─ npm run build → Production build
│
└─ Backend
   ├─ pip install → Install dependencies
   └─ python app.py → Flask dev server (5000)

Production Setup
├─ Frontend Build
│  ├─ npm run build → Create dist/
│  └─ Deploy to → Vercel/Netlify/S3
│
└─ Backend
   ├─ gunicorn → Production server
   └─ Deploy to → Heroku/Railway/EC2
```

## File Organization

```
password/
├── frontend/                    # NEW: React Dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── PasswordGenerator.jsx
│   │   │   ├── BreachChecker.jsx
│   │   │   ├── StrengthAnalyzer.jsx
│   │   │   ├── DictionaryAttack.jsx
│   │   │   └── PageTemplates.jsx
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── postcss.config.js
│   └── README.md
│
├── project/                     # EXISTING: Flask Backend
│   ├── app.py
│   ├── requirements.txt
│   ├── templates/
│   ├── static/
│   └── uploads/
│
├── SETUP_GUIDE.md              # Installation guide
├── DASHBOARD_ARCHITECTURE.md   # Design system
├── DASHBOARD_IMPLEMENTATION.md # Developer guide
└── QUICK_START.md             # Quick reference

```

## Performance Optimization Path

```
Code → Bundling → Minification → Optimization → Deployment

Frontend:
  React Code
      ↓
  Vite Bundler
      ↓
  Tree-shaking (remove unused code)
      ↓
  Minification (CSS, JS, HTML)
      ↓
  Gzip Compression
      ↓
  dist/ folder (~150KB gzipped)
      ↓
  Deploy to CDN

Backend:
  Python Code
      ↓
  Flask Application
      ↓
  Gunicorn Worker (production)
      ↓
  Nginx Reverse Proxy (optional)
      ↓
  Server (Heroku/AWS/etc)
```

## Security Architecture

```
Frontend Security:
├─ Input validation (client-side)
├─ HTTPS only (production)
├─ No credentials exposed
├─ CORS headers configured
└─ XSS prevention

Backend Security:
├─ Input validation (server-side)
├─ Password hashing (bcrypt)
├─ HIBP k-anonymity (privacy)
├─ Rate limiting (optional)
├─ Session management
└─ Error handling

External Security:
├─ HIBP API (trusted source)
├─ HTTPS only connections
└─ No password logging
```

## API Response Flow

```
Client Request:
  {
    "password": "SuperSecret123!"
  }
           ↓
       Processing
           ↓
Server Response:
  {
    "score": 85,
    "label": "Strong",
    "feedback": [...],
    "entropy": 68.5,
    "leaked_check": {
      "is_leaked": false,
      "message": "Password safe",
      "severity": "safe",
      "source": "HIBP API"
    }
  }
           ↓
  Frontend Display
           ↓
  Animated Components
```

---

This diagram shows the complete system architecture from user browser through frontend, backend, to external APIs.
