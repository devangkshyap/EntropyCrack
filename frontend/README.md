# EntropyCrack Dashboard - Frontend Setup

A modern cybersecurity password analysis dashboard built with React, Tailwind CSS, and Framer Motion.

## Features

- **Responsive Dashboard Layout** - Sticky navbar, collapsible sidebar, dynamic content
- **Dark Glassmorphism Theme** - Professional cybersecurity aesthetic with neon accents
- **Multiple Tools** - Password generator, breach checker, strength analyzer, and more
- **Smooth Animations** - Framer Motion transitions and hover effects
- **Mobile Friendly** - Works seamlessly on desktop and mobile devices

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx       # Top navigation bar with search, theme, profile
│   │   └── Sidebar.jsx      # Collapsible sidebar with menu items
│   ├── pages/
│   │   ├── Dashboard.jsx           # Main dashboard with stats and quick access
│   │   ├── PasswordGenerator.jsx   # Password generation tool
│   │   ├── BreachChecker.jsx       # HIBP breach checking
│   │   ├── StrengthAnalyzer.jsx    # Password strength analysis
│   │   ├── DictionaryAttack.jsx    # Dictionary attack simulation
│   │   └── PageTemplates.jsx       # Template components for other pages
│   ├── App.jsx              # Main app router
│   ├── index.jsx            # React entry point
│   └── index.css            # Global styles
├── index.html               # HTML entry point
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind CSS config
├── postcss.config.js        # PostCSS config
└── package.json             # Dependencies

## Installation

```bash
cd frontend
npm install
```

## Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Build

```bash
npm run build
```

## Dependencies

- **React 18** - UI framework
- **React Router DOM 6** - Routing
- **Framer Motion 10** - Animations
- **Lucide React** - Icons
- **Axios** - HTTP client
- **Tailwind CSS 3** - Styling
- **Vite** - Build tool

## Color Scheme

- Primary: `#00ff41` (Neon Green)
- Secondary: `#00d9ff` (Neon Blue)
- Accent: `#ff6b35` (Neon Orange)
- Background: `#0a0e27` (Dark Blue)
- Card: `#1a1f3a` (Dark Card)

## Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## API Integration

The frontend is configured to proxy API requests to the Flask backend:

- `/analyze` - Strength analysis
- `/crack` - Dictionary/brute force attacks
- `/generate` - Password generation
- `/history` - Session history

Make sure the Flask backend is running on `http://localhost:5000`

## Customization

### Theme Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
colors: {
  'neon-green': '#00ff41',
  'neon-blue': '#00d9ff',
  'neon-orange': '#ff6b35',
}
```

### Sidebar Menu Items

Edit `src/components/Sidebar.jsx` to add/remove menu items:

```javascript
const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  // Add more items here
];
```

### Adding New Pages

1. Create a new component in `src/pages/`
2. Add the route in `src/App.jsx`
3. Add menu item in `src/components/Sidebar.jsx`

## Performance Tips

- Images are optimized with lazy loading
- CSS is minified and tree-shaken
- JavaScript is code-split by route
- Use React DevTools Profiler to identify bottlenecks

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT
