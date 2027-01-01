import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { QuickTestProvider } from './contexts/QuickTestContext';
import Dashboard from './pages/Dashboard';
import PasswordGenerator from './pages/PasswordGenerator';
import BreachChecker from './pages/BreachChecker';
import StrengthAnalyzer from './pages/StrengthAnalyzer';
import DictionaryAttack from './pages/DictionaryAttack';
import {
  KeywordBoost,
  ComparePasswords,
  SessionHistory,
  PasswordQuiz,
  PasswordAgeCalculator,
  BatchAnalysis,
  Reports,
  AttackVisualization,
  Settings
} from './pages/PageTemplates';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  const [wordlistWarning, setWordlistWarning] = useState('');

  useEffect(() => {
    let active = true;

    fetch('/wordlist/status')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Wordlist status request failed: ${response.status}`);
        }
        return response.json();
      })
      .then((status) => {
        if (active && !status.available) {
          setWordlistWarning(status.warning);
        }
      })
      .catch((error) => {
        console.error('Unable to check wordlist status:', error);
        if (active) {
          setWordlistWarning('Wordlist status could not be checked. Dictionary-based features may be unavailable.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <Router>
      <QuickTestProvider>
        <div className="app-shell min-h-screen bg-dark-bg">
        <Navbar setSidebarOpen={setSidebarOpen} />

        <div className="flex pt-16">
          <Sidebar
            isOpen={sidebarOpen}
          />

          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close navigation"
              className="sidebar-backdrop fixed inset-0 z-30 hidden bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <main className={`app-main min-w-0 flex-1 transition-[margin] duration-200 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
            <div className="mx-auto max-w-[1440px] p-5 md:p-8 xl:p-10">
              {wordlistWarning && (
                <div role="alert" className="mb-5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
                  {wordlistWarning}
                </div>
              )}
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/generator" element={<PasswordGenerator />} />
                <Route path="/password-generator" element={<PasswordGenerator />} />
                <Route path="/keyword-boost" element={<KeywordBoost />} />
                <Route path="/breach-checker" element={<BreachChecker />} />
                <Route path="/strength-analyzer" element={<StrengthAnalyzer />} />
                <Route path="/dictionary-attack" element={<DictionaryAttack />} />
                <Route path="/compare" element={<ComparePasswords />} />
                <Route path="/history" element={<SessionHistory />} />
                <Route path="/session-history" element={<SessionHistory />} />
                <Route path="/quiz" element={<PasswordQuiz />} />
                <Route path="/age-calculator" element={<PasswordAgeCalculator />} />
                <Route path="/batch-analysis" element={<BatchAnalysis />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/attack-viz" element={<AttackVisualization />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </div>
          </main>
        </div>
        </div>
      </QuickTestProvider>
    </Router>
  );
}

export default App;
