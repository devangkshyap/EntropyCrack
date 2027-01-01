import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/entropycrack-logo.png';

const Navbar = ({ setSidebarOpen }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const tools = [
    { name: 'Password Generator', path: '/generator' },
    { name: 'Breach Checker', path: '/breach-checker' },
    { name: 'Strength Analyzer', path: '/strength-analyzer' },
    { name: 'Dictionary Attack', path: '/dictionary-attack' },
    { name: 'Compare Passwords', path: '/compare' },
    { name: 'Keyword Boost', path: '/keyword-boost' },
    { name: 'Session History', path: '/history' },
    { name: 'Password Quiz', path: '/quiz' },
    { name: 'Password Age Calculator', path: '/age-calculator' },
    { name: 'Batch Analysis', path: '/batch-analysis' },
    { name: 'Reports', path: '/reports' },
    { name: 'Attack Visualization', path: '/attack-viz' },
    { name: 'Settings', path: '/settings' },
    { name: 'Dashboard', path: '/' },
  ];

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = tools.filter(tool =>
        tool.name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectTool = (path) => {
    navigate(path);
    setSearchQuery('');
    setSearchResults([]);
    setMobileSearchOpen(false);
  };

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMobileSearchOpen(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      }

      if (event.key === 'Escape') {
        setSearchResults([]);
        setMobileSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <motion.nav
      className="app-navbar fixed inset-x-0 top-0 z-50 h-16 border-b border-dark-border bg-dark-card"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex h-full items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setSidebarOpen((isOpen) => !isOpen)}
            className="rounded-md p-2 text-gray-400 hover:bg-dark-hover hover:text-gray-100"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center">
              <img src={logo} alt="" className="h-10 w-10 object-contain" />
            </div>
            <span className="truncate text-base font-semibold tracking-tight text-gray-100">EntropyCrack</span>
          </div>
        </div>

        <button
          type="button"
          aria-label="Open tool search"
          aria-expanded={mobileSearchOpen}
          onClick={() => {
            const nextOpen = !mobileSearchOpen;
            setMobileSearchOpen(nextOpen);
            if (nextOpen) window.setTimeout(() => searchInputRef.current?.focus(), 0);
          }}
          className="rounded-md p-2 text-gray-400 hover:bg-dark-hover hover:text-gray-100 md:hidden"
        >
          <Search size={18} />
        </button>

        <div className="navbar-search-dock" data-open={mobileSearchOpen}>
          <div className="relative w-full">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              id="tool-search"
              name="tool-navigation-query"
              autoComplete="new-password"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              role="combobox"
              aria-label="Search tools"
              aria-autocomplete="list"
              aria-controls="tool-search-results"
              aria-expanded={searchResults.length > 0}
              placeholder="Search tools"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchQuery && setSearchResults(
                tools.filter(tool => tool.name.toLowerCase().includes(searchQuery.toLowerCase()))
              )}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setSearchResults([]);
                  setMobileSearchOpen(false);
                  searchInputRef.current?.blur();
                }
              }}
              className={`h-10 w-full rounded-lg border border-dark-border bg-dark-bg py-2 pl-10 ${searchQuery ? 'pr-10' : 'pr-16'} text-sm text-gray-100 placeholder-gray-500 focus:border-neon-green focus:ring-2 focus:ring-neon-green/20`}
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear tool search"
                title="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-500 hover:bg-dark-hover hover:text-gray-200"
              >
                <X size={14} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-dark-border bg-dark-card px-1.5 py-0.5 font-mono text-[9px] text-gray-500 md:block">Ctrl+K</kbd>
            )}

            {searchResults.length > 0 && (
              <motion.div
                id="tool-search-results"
                role="listbox"
                aria-label="Matching tools"
                className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-dark-border bg-dark-card shadow-xl"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {searchResults.map((tool) => (
                  <button
                    key={tool.path}
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={() => handleSelectTool(tool.path)}
                    className="w-full border-b border-dark-border px-4 py-2.5 text-left text-sm text-gray-300 last:border-b-0 hover:bg-dark-hover hover:text-gray-100"
                  >
                    {tool.name}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs text-gray-400">
          <span className="h-2 w-2 rounded-full bg-neon-green" />
          <span className="hidden sm:inline">Session workspace</span>
          <span className="sm:hidden">Session</span>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
