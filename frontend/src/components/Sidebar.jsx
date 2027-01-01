import React from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Key,
  Zap,
  Shield,
  Activity,
  Zap as ZapAttack,
  GitCompare,
  History,
  HelpCircle,
  Clock,
  Layers,
  BarChart3,
  Radar,
  Settings,
} from 'lucide-react';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const MotionLink = motion(Link);

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Tools', divider: true },
    { path: '/generator', label: 'Password Generator', icon: Key },
    { path: '/keyword-boost', label: 'Keyword Boost', icon: Zap },
    { path: '/breach-checker', label: 'Breach Checker', icon: Shield },
    { path: '/strength-analyzer', label: 'Strength Analyzer', icon: Activity },
    { path: '/dictionary-attack', label: 'Dictionary Attack', icon: ZapAttack },
    { path: '/compare', label: 'Compare Passwords', icon: GitCompare },
    { label: 'Analysis', divider: true },
    { path: '/history', label: 'Session History', icon: History },
    { path: '/quiz', label: 'Password Quiz', icon: HelpCircle },
    { path: '/age-calculator', label: 'Age Calculator', icon: Clock },
    { path: '/batch-analysis', label: 'Batch Analysis', icon: Layers },
    { path: '/reports', label: 'Reports', icon: BarChart3 },
    { path: '/attack-viz', label: 'Attack Viz', icon: Radar },
    { label: 'Account', divider: true },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  const containerVariants = {
    open: { width: '256px' },
    closed: { width: '80px' }
  };

  const labelVariants = {
    open: { opacity: 1, x: 0 },
    closed: { opacity: 0, x: -10 }
  };

  return (
    <motion.aside
      data-open={isOpen}
      className="app-sidebar fixed left-0 top-16 z-40 h-[calc(100vh-64px)] overflow-y-auto border-r border-dark-border bg-dark-card"
      variants={containerVariants}
      animate={isOpen ? 'open' : 'closed'}
      transition={{ duration: 0.2 }}
    >
      <nav aria-label="Main navigation" className="space-y-1 p-3">
        {menuItems.map((item, idx) => {
          if (item.divider) {
            return (
              <div key={item.label} className={`px-3 pb-2 pt-5 ${idx === 1 ? 'pt-3' : ''}`}>
                <motion.p
                  className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500"
                  variants={labelVariants}
                  animate={isOpen ? 'open' : 'closed'}
                  transition={{ duration: 0.15 }}
                >
                  {item.label}
                </motion.p>
              </div>
            );
          }

          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <MotionLink
              key={item.path}
              to={item.path}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              title={!isOpen ? item.label : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-neon-green/[0.08] text-neon-green'
                      : 'text-gray-400 hover:bg-white/[0.035] hover:text-gray-100'
                }`}
              whileTap={{ scale: 0.99 }}
            >
                <span
                    aria-hidden="true"
                    className={`absolute bottom-2 left-0 top-2 w-0.5 rounded-full transition-opacity ${
                      isActive ? 'bg-neon-green opacity-100 shadow-[0_0_12px_rgba(88,201,159,0.8)]' : 'opacity-0'
                    }`}
                />
                <Icon size={18} className="shrink-0" />

                <motion.span
                  className="truncate text-[13px] font-medium"
                  variants={labelVariants}
                  animate={isOpen ? 'open' : 'closed'}
                  transition={{ duration: 0.15 }}
                >
                  {item.label}
                </motion.span>

                {!isOpen && (
                  <span className="absolute left-full z-50 ml-2 hidden whitespace-nowrap rounded-md border border-dark-border bg-dark-card px-2.5 py-1.5 text-xs text-gray-200 shadow-lg group-hover:block">
                    {item.label}
                  </span>
                )}
            </MotionLink>
          );
        })}
      </nav>
    </motion.aside>
  );
};

export default Sidebar;
