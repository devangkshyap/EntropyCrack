# EntropyCrack Dashboard - Quick Start Commands

## 🚀 Get Running in 5 Minutes

### Install Backend Dependencies
From the repository root:
```bash
pip install -r backend/requirements.txt
```

### Step 1: Install Frontend Dependencies
```bash
cd frontend
npm install
```

### Step 2: Start Frontend (Terminal 1)
```bash
npm run dev
```
✅ Dashboard available at: **http://localhost:5173**

### Step 3: Start Backend (Terminal 2)
```bash
python backend/app.py
```
✅ API available at: **http://localhost:5000**

### Step 4: Open Dashboard
Visit **http://localhost:5173** in your browser

### Wordlist-dependent tools
Dictionary and mutation simulations and memorable-password generation require `backend/wordlists/common.txt`. Wordlists are not included in the repository. See [SETUP_GUIDE.md](SETUP_GUIDE.md#provide-wordlists-after-cloning) for how to add one. The dashboard warns when the file is missing or empty.

---

## 📁 What's New

```
frontend/                          ← NEW REACT DASHBOARD
├── src/
│   ├── components/Navbar.jsx     ← Top nav with search/theme
│   ├── components/Sidebar.jsx    ← Collapsible menu
│   ├── pages/Dashboard.jsx       ← Main stats page
│   ├── pages/PasswordGenerator.jsx
│   ├── pages/BreachChecker.jsx
│   ├── pages/StrengthAnalyzer.jsx
│   └── ...more pages
├── package.json                   ← Dependencies
├── tailwind.config.js            ← Styling
└── vite.config.js                ← Build config
```

---

## 🎨 Features at a Glance

### Dashboard
- **Statistics Cards** - Passwords analyzed, security score, threats detected
- **Quick Access Tools** - 6 main tools available instantly
- **Recent Activity** - See what you've done
- **Feature Overview** - Learn about the app

### Tools
1. **Password Generator** - Create strong passwords with options
2. **Breach Checker** - Check if password is in HIBP database
3. **Strength Analyzer** - Detailed password strength analysis
4. **Dictionary Attack** - Simulate cracking attempts
5. **Keyword Boost** - Generate passwords from keywords
6. **Compare Passwords** - Side-by-side comparison
7. **Session History** - Track analysis history
8. **Password Quiz** - Learn password security
9. **Age Calculator** - Know when to change passwords
10. **Batch Analysis** - Analyze multiple passwords
11. **Reports** - Generate security reports
12. **Attack Visualization** - See attack methods
13. **Settings** - Customize preferences

### Navigation
- **Sidebar** - Click items to switch tools
- **Navbar** - Search, theme toggle, notifications
- **Mobile Menu** - Hamburger menu on small screens

---

## 🎨 Design Highlights

### Color Scheme
```
Neon Green (#00ff41)   - Primary actions
Neon Blue (#00d9ff)    - Secondary elements
Neon Orange (#ff6b35)  - Accents & warnings
Dark Background        - Cybersecurity aesthetic
```

### Animations
- Smooth page transitions
- Hover lift effects on cards
- Sidebar collapse animation
- Button press feedback
- Active menu highlighting

### Responsive
- Desktop (>1024px) - Full sidebar
- Tablet (768-1024px) - Flexible layout
- Mobile (<768px) - Hamburger menu

---

## 🔧 Development Commands

### Development Server
```bash
cd frontend
npm run dev
```

### Production Build
```bash
npm run build
```

### Clean Installation
```bash
rm -rf node_modules package-lock.json
npm install
```

### Check for Errors
```bash
npm run build  # Will show any errors
```

---

## 🔌 API Integration

All tools automatically communicate with the Flask backend:

### Available Endpoints
```
POST /analyze              → Analyze password strength
POST /crack               → Run dictionary attack
POST /generate            → Generate new password
POST /generate/related    → Generate keyword password
GET  /history            → Get analysis history
POST /compare            → Compare two passwords
POST /batch-analyze      → Analyze multiple passwords
POST /report/generate    → Generate security report
... and more
```

### How It Works
1. Frontend sends request to `/endpoint`
2. Vite proxy forwards to `http://localhost:5000`
3. Flask backend processes request
4. Response sent back to frontend
5. Frontend displays results

---

## 📱 Browser Support

✅ Chrome/Edge 90+
✅ Firefox 88+
✅ Safari 14+
✅ Mobile browsers
✅ Responsive design

---

## 🐛 Troubleshooting

### Port 5173 Already in Use
```bash
npm run dev -- --port 5174
```

### Port 5000 Already in Use
Edit `project/app.py`:
```python
app.run(port=5001)  # Change from 5000
```

### API Not Responding
- Check Flask is running: `python project/app.py`
- Check Flask is on localhost:5000
- Check network tab in DevTools

### Styles Look Wrong
- Clear browser cache (Ctrl+F5)
- Rebuild: `npm run build`
- Restart dev server

### Sidebar Not Animating
- Ensure Framer Motion is installed: `npm install framer-motion`
- Restart dev server

---

## 📚 Documentation

### For Setup & Installation
👉 **SETUP_GUIDE.md**
- Step-by-step installation
- Frontend & backend setup
- Running both services
- Building for production

### For Design & Architecture
👉 **DASHBOARD_ARCHITECTURE.md**
- Visual layout structure
- Color palette
- Component hierarchy
- Animation effects
- Responsive design

### For Development
👉 **DASHBOARD_IMPLEMENTATION.md**
- Adding new tool pages
- Creating components
- API patterns
- Animation patterns
- Styling guides

### Complete Overview
👉 **README.md**
- Main project overview
- Features and setup
- API reference

---

## 🎯 Common Tasks

### Add a New Tool Page

1. Create `src/pages/MyTool.jsx`
```jsx
import React from 'react';
import { motion } from 'framer-motion';

const MyTool = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <h1>My Tool</h1>
  </motion.div>
);

export default MyTool;
```

2. Add route in `src/App.jsx`
```jsx
<Route path="/my-tool" element={<MyTool />} />
```

3. Add to sidebar in `src/components/Sidebar.jsx`
```javascript
{ path: '/my-tool', label: 'My Tool', icon: MyIcon }
```

### Change Colors

Edit `tailwind.config.js`:
```javascript
colors: {
  'neon-green': '#00ff41',   ← Change these
  'neon-blue': '#00d9ff',
  'neon-orange': '#ff6b35',
}
```

### Customize Sidebar Menu

Edit `src/components/Sidebar.jsx` - `menuItems` array

### Change Navbar Logo

Edit `src/components/Navbar.jsx` - Logo section

---

## 📊 Architecture Overview

```
Browser (localhost:5173)
        ↓
    Vite Dev Server
        ↓
    React App
    ├─ Navbar component
    ├─ Sidebar component
    └─ Page components
        ↓
    Vite Proxy (localhost:5173)
        ↓
    Flask Backend (localhost:5000)
        ├─ /analyze endpoint
        ├─ /generate endpoint
        ├─ /crack endpoint
        └─ More endpoints...
```

---

## 🎓 Learning Path

1. **Start Here** → SETUP_GUIDE.md (Installation)
2. **Explore** → Visit http://localhost:5173
3. **Understand Design** → DASHBOARD_ARCHITECTURE.md
4. **Start Coding** → DASHBOARD_IMPLEMENTATION.md
5. **Customize** → Edit components and styles
6. **Deploy** → Production build guide

---

## 💡 Pro Tips

### Speed Up Development
- Use React DevTools extension
- Use VS Code REST Client for API testing
- Use browser DevTools for CSS debugging
- Reload only when needed (Vite hot reload helps)

### Optimize Performance
- Use lazy loading for heavy components
- Optimize images
- Tree-shake unused CSS
- Minimize dependencies

### Write Better Code
- Use TypeScript (optional)
- Add PropTypes for validation
- Create reusable components
- Follow component patterns

### Test Your Work
- Test on mobile (use DevTools)
- Test with different browsers
- Test network latency
- Test with slow connections

---

## 🚀 Deployment Options

### Frontend Only (Static)
```bash
npm run build
# Deploy dist/ to Vercel, Netlify, or AWS S3
```

### Full Stack (Flask + React)
```bash
# Build React
npm run build

# Deploy with Flask to:
# - Heroku
# - Railway
# - Fly.io
# - AWS EC2
# - DigitalOcean
```

### Docker (Optional)
```dockerfile
FROM node:18 as builder
WORKDIR /app
COPY frontend .
RUN npm install && npm run build

FROM python:3.11
COPY project/ .
RUN pip install -r requirements.txt
COPY --from=builder /app/dist ./static
CMD ["gunicorn", "app:app"]
```

---

## 📞 Support

- **Stuck on setup?** → SETUP_GUIDE.md
- **Design questions?** → DASHBOARD_ARCHITECTURE.md
- **Want to code?** → DASHBOARD_IMPLEMENTATION.md
- **API issues?** → Check Flask logs
- **Style issues?** → Check Tailwind config
- **Animation issues?** → Check Framer Motion docs

---

## ✅ Checklist

- [ ] Node.js 16+ installed
- [ ] Python 3.8+ installed
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend dependencies installed (`pip install -r requirements.txt`)
- [ ] Frontend running on localhost:5173
- [ ] Backend running on localhost:5000
- [ ] Can see dashboard in browser
- [ ] Can click between pages
- [ ] Can use tools without errors

---

## 🎉 Ready to Go!

You now have a fully functional, modern cybersecurity password dashboard!

**Next Steps:**
1. Open terminal in `frontend/` folder
2. Run `npm install`
3. Run `npm run dev`
4. Open http://localhost:5173
5. Start exploring! 🚀

**Questions?** Check the documentation files in the root directory.

---

**Happy coding! 💻🔒**
