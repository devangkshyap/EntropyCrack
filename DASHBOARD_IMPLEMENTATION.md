# EntropyCrack Dashboard - Implementation Guide

## Quick Reference for Developers

### Adding a New Tool Page

#### Step 1: Create the Page Component

Create `src/pages/MyNewTool.jsx`:

```jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MyIcon } from 'lucide-react';
import axios from 'axios';

const MyNewTool = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-neon mb-2 flex items-center gap-2">
          <MyIcon size={32} /> My New Tool
        </h1>
        <p className="text-gray-400">Description of what this tool does</p>
      </motion.div>

      {/* Your content here */}
      <motion.div variants={itemVariants} className="p-8 rounded-xl bg-dark-card border border-dark-border">
        {/* Component content */}
      </motion.div>
    </motion.div>
  );
};

export default MyNewTool;
```

#### Step 2: Add Route in App.jsx

```jsx
import MyNewTool from './pages/MyNewTool';

// In Routes:
<Route path="/my-tool" element={<MyNewTool />} />
```

#### Step 3: Add Sidebar Menu Item

Edit `src/components/Sidebar.jsx`:

```javascript
const menuItems = [
  // ... existing items
  { path: '/my-tool', label: 'My New Tool', icon: MyIcon },
  // ...
];
```

### Creating Reusable Components

#### Card Component

```jsx
// src/components/Card.jsx
import { motion } from 'framer-motion';

export const Card = ({ children, className = '' }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className={`p-6 rounded-xl bg-dark-card border border-dark-border hover:border-neon-blue transition-all ${className}`}
  >
    {children}
  </motion.div>
);
```

Usage:
```jsx
<Card>
  <h3 className="text-lg font-bold text-gray-100">Card Title</h3>
  <p className="text-gray-400">Card content</p>
</Card>
```

#### Input Field Component

```jsx
// src/components/Input.jsx
export const Input = ({ label, ...props }) => (
  <div className="space-y-2">
    {label && <label className="block text-sm font-semibold text-gray-300">{label}</label>}
    <input
      {...props}
      className="w-full px-4 py-3 rounded-lg bg-dark-hover border border-dark-border text-gray-200 focus:outline-none focus:border-neon-blue transition-colors"
    />
  </div>
);
```

### API Integration Pattern

```jsx
import axios from 'axios';

const handleAnalyze = async () => {
  setLoading(true);
  try {
    const response = await axios.post('/analyze', {
      password: password
    });
    setResult(response.data);
  } catch (error) {
    console.error('Error:', error);
    // Show error toast
  } finally {
    setLoading(false);
  }
};
```

### Animation Patterns

#### Staggered Children

```jsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

// Usage:
<motion.div variants={containerVariants} initial="hidden" animate="visible">
  {items.map((item) => (
    <motion.div key={item.id} variants={itemVariants}>
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

#### Hover Effects

```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="px-6 py-3 bg-gradient-neon text-dark-bg rounded-lg"
>
  Click Me
</motion.button>
```

### Styling Patterns

#### Gradient Text

```jsx
<h1 className="text-transparent bg-clip-text bg-gradient-neon">
  Gradient Text
</h1>
```

#### Card Variants

```jsx
// Basic card
<div className="p-6 rounded-xl bg-dark-card border border-dark-border" />

// Card with hover effect
<div className="p-6 rounded-xl bg-dark-card border border-dark-border hover:border-neon-blue transition-colors" />

// Card with glow
<div className="p-6 rounded-xl bg-dark-card border border-neon-green/30 shadow-neon-glow" />
```

#### Status Colors

```jsx
// Success
<div className="p-4 rounded-lg bg-neon-green/20 border border-neon-green">
  <p className="text-neon-green">Success</p>
</div>

// Warning
<div className="p-4 rounded-lg bg-neon-orange/20 border border-neon-orange">
  <p className="text-neon-orange">Warning</p>
</div>

// Error
<div className="p-4 rounded-lg bg-red-500/20 border border-red-500">
  <p className="text-red-500">Error</p>
</div>
```

### Form Handling Example

```jsx
const MyForm = () => {
  const [formData, setFormData] = useState({
    password: '',
    length: 16,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Send to API
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        name="password"
        type="password"
        value={formData.password}
        onChange={handleChange}
        placeholder="Enter password..."
      />
      <input
        name="length"
        type="range"
        min="4"
        max="128"
        value={formData.length}
        onChange={handleChange}
      />
      <button type="submit" className="w-full px-6 py-3 bg-gradient-neon text-dark-bg rounded-lg">
        Submit
      </button>
    </form>
  );
};
```

### State Management with Zustand (Optional)

```jsx
// src/store/passwordStore.js
import create from 'zustand';

export const usePasswordStore = create((set) => ({
  history: [],
  addToHistory: (entry) => set((state) => ({
    history: [entry, ...state.history].slice(0, 10),
  })),
  clearHistory: () => set({ history: [] }),
}));

// Usage:
const MyComponent = () => {
  const { history, addToHistory } = usePasswordStore();
  // ...
};
```

### Responsive Utilities

```jsx
// Hide on mobile, show on tablet+
<div className="hidden md:block">Desktop only</div>

// Full width on mobile, max-width on desktop
<div className="w-full max-w-4xl mx-auto">Content</div>

// Grid that adjusts columns
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Items */}
</div>

// Flex that wraps on mobile
<div className="flex flex-col md:flex-row gap-4">
  {/* Items */}
</div>
```

### Common Imports

```jsx
// Page layout
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Icons (from lucide-react)
import {
  Key,
  Shield,
  Activity,
  Settings,
  Menu,
  X,
  // ... more icons
} from 'lucide-react';

// HTTP
import axios from 'axios';

// State
import { useState } from 'react';
```

### Debugging Tips

```jsx
// Console logging
console.log('Component mounted', { data });

// React DevTools
// Install React DevTools browser extension
// Use Profiler to find performance issues

// Network debugging
// Open DevTools -> Network tab
// Check API calls

// Framer Motion debugging
<motion.div
  onAnimationComplete={() => console.log('Animation done')}
  onAnimationStart={() => console.log('Animation started')}
>
  Content
</motion.div>
```

### Performance Optimization

```jsx
// Lazy load component
import { lazy, Suspense } from 'react';

const MyComponent = lazy(() => import('./MyComponent'));

// Usage:
<Suspense fallback={<div>Loading...</div>}>
  <MyComponent />
</Suspense>

// Memoize expensive component
import { memo } from 'react';

export const ExpensiveComponent = memo(({ data }) => {
  return <div>{data}</div>;
});

// useCallback for event handlers
import { useCallback } from 'react';

const handleClick = useCallback(() => {
  console.log('Clicked');
}, []);
```

### Error Handling

```jsx
const MyPage = () => {
  const [error, setError] = useState(null);

  try {
    // Your code
  } catch (err) {
    setError(err.message);
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return <div>{/* Your component */}</div>;
};
```

### Testing Setup

```bash
# Install testing libraries
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest

# Create test file: MyComponent.test.jsx
import { render, screen } from '@testing-library/react';
import MyComponent from './MyComponent';

test('renders component', () => {
  render(<MyComponent />);
  expect(screen.getByText('Hello')).toBeInTheDocument();
});

# Run tests
npm test
```

---

## Common Issues & Solutions

### Issue: Sidebar not collapsing
**Solution:** Check that `sidebarOpen` state is being passed correctly from App to Sidebar

### Issue: API calls not working
**Solution:** Make sure Flask backend is running on localhost:5000 and CORS is enabled

### Issue: Styles not applying
**Solution:** Ensure Tailwind classes are spelled correctly and production build includes the content paths

### Issue: Animations stuttering
**Solution:** Use `will-change` CSS property or reduce animation complexity on slower devices

### Issue: Mobile layout broken
**Solution:** Check responsive breakpoints and test with browser DevTools mobile view

---

## Useful Resources

- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)
- [React Router Docs](https://reactrouter.com/)
- [Axios Docs](https://axios-http.com/)
