# EntropyCrack Dashboard - Complete Installation Guide

This guide covers the React dashboard and its Flask backend. The older `project/` application is retained separately.

## Prerequisites

- Node.js supported by Vite 8 and npm
- Python 3.10+ (for backend)
- Git

## Part 1: Backend Setup

From the repository root, install the backend dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
```

Start the Flask service:

```powershell
python backend/app.py
```

The API and built dashboard are served at `http://localhost:5000`.

### Provide wordlists after cloning

The dictionary and mutation simulations, memorable-password generation, and local breach fallback require a non-empty `backend/wordlists/common.txt`. Large wordlists are not tracked in Git. Supply a wordlist you have permission to use, with one entry per line:

```powershell
New-Item -ItemType Directory -Force backend\wordlists | Out-Null
Copy-Item "C:\path\to\your-wordlist.txt" backend\wordlists\common.txt
```

ASCII and Latin-1 text are supported. Restart the Flask backend after providing or changing the file. `backend/wordlists/*.txt` is ignored, so these lists will not be added to Git by accident. The current backend reads `common.txt`; it does not use `combined.txt`.

If the file is missing or empty, the dashboard displays a warning and dictionary-dependent simulations report as unavailable. Random password generation and other non-wordlist features continue to work.

## Part 2: Frontend Setup

Install the JavaScript dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend is available at `http://localhost:5173`. Its Vite proxy forwards API requests, including wordlist status, to the Flask service on port 5000.

## Running Both Services

### Terminal 1: Backend

```bash
python backend/app.py
```

### Terminal 2: Frontend

```bash
cd frontend
npm run dev
```

Now you can access the dashboard at `http://localhost:5173`

## Project Structure

```
password/
├── project/
│   ├── app.py                 # Flask backend
│   ├── requirements.txt       # Python dependencies
│   ├── templates/             # HTML templates (old)
│   ├── static/               # Static files (old)
│   └── uploads/              # Upload directory
├── frontend/                  # React dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/            # All page components
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

## Building for Production

Run the production build from `frontend/`:

```bash
cd frontend
npm run build
```

Vite writes the optimized files to `backend/static/dist/`, the directory served by `backend/app.py`.

For production, run the Flask app with a production WSGI server, for example:

```bash
pip install gunicorn
gunicorn -w 4 backend.app:app --bind 0.0.0.0:5000
```

## Troubleshooting

### Port Already in Use

If port 5173 or 5000 is already in use:

**Frontend:**
```bash
npm run dev -- --port 5174
```

**Backend:**
```python
app.run(port=5001)
```

### CORS Issues

The backend should allow CORS. Check `app.py` has:

```python
from flask_cors import CORS
CORS(app)
```

### Dependencies Not Installing

Clear cache and reinstall:

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Features Implemented

✅ **Dashboard Layout**
- Sticky navbar with search, theme toggle, notifications
- Collapsible sidebar with smooth animations
- Responsive design for mobile/tablet/desktop

✅ **Main Dashboard Page**
- Statistics cards showing key metrics
- Quick access tool buttons
- Recent activity log
- Feature overview

✅ **Password Tools**
- Password Generator with customizable options
- Breach Checker using HIBP API
- Strength Analyzer with detailed feedback
- Dictionary Attack simulation
- (Other tools with placeholder templates)

✅ **UI/UX**
- Dark glassmorphism theme
- Neon gradient accents (green/blue/orange)
- Smooth Framer Motion animations
- Lucide React icons
- Tailwind CSS responsive design

✅ **Navigation**
- React Router for multi-page navigation
- Smooth page transitions
- Active menu highlighting
- Mobile hamburger menu

## Next Steps

1. **Enhance Tool Pages** - Replace placeholder components with full implementations
2. **Add Forms & Validation** - Complete form handling for all tools
3. **Implement Real-time Updates** - WebSocket for live analysis
4. **Add Authentication** - User accounts and login
5. **Database Integration** - Store analysis history
6. **Mobile Optimization** - Improve mobile UX
7. **Performance** - Code splitting and lazy loading
8. **Testing** - Unit and integration tests

## API Documentation

### Generate Password

```bash
POST /generate
Body: {
  "length": 16,
  "use_upper": true,
  "use_lower": true,
  "use_digits": true,
  "use_special": true,
  "memorable": false
}
```

### Analyze Password

```bash
POST /analyze
Body: {
  "password": "your_password_here"
}
```

### Check Breach Status

Uses the `/analyze` endpoint which includes `leaked_check` in response.

### Dictionary Attack

```bash
POST /crack
Body: {
  "password": "your_password_here"
}
```

See `project/app.py` for complete API documentation.

## Support & Documentation

For more info:
- See `frontend/README.md` for frontend details
- See `project/app.py` for backend API details
- See `DOCUMENTATION_INDEX.md` in root for full docs

## License

MIT
