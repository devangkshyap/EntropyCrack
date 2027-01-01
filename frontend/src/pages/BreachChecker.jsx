import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, AlertCircle, CheckCircle, Search, ArrowUpRight, Fingerprint, Lock, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import { useQuickTest } from '../contexts/QuickTestContext';
import ToolPageHeader from '../components/ToolPageHeader';

const BreachChecker = () => {
  const { quickTestPassword, setQuickTestPassword } = useQuickTest();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [protocolStep, setProtocolStep] = useState(0);
  const [sha1Prefix, setSha1Prefix] = useState('');

  useEffect(() => {
    if (!quickTestPassword) return;
    setPassword(quickTestPassword);
    setResult(null);
    setQuickTestPassword('');
  }, [quickTestPassword, setQuickTestPassword]);

  const handleCheckBreach = async () => {
    if (!password) return;
    setLoading(true);
    setError('');
    setResult(null);
    setProtocolStep(0);
    setSha1Prefix('');
    try {
      setProtocolStep(1);
      const digest = await window.crypto.subtle.digest('SHA-1', new TextEncoder().encode(password));
      const prefix = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase().slice(0, 5);
      setSha1Prefix(prefix);
      setProtocolStep(2);
      const response = await axios.post('/analyze', { password });
      setResult(response.data.leaked_check);
      setProtocolStep(response.data.leaked_check?.source?.includes('Have I Been Pwned') ? 3 : 2);
    } catch (error) {
      console.error('Error checking breach:', error);
      setError('The breach check could not be completed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPassword('');
    setShowPassword(false);
    setResult(null);
    setError('');
    setProtocolStep(0);
    setSha1Prefix('');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      data-tone="mint"
      className="tool-page mx-auto max-w-7xl space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <ToolPageHeader title="Breach intelligence" icon={Shield} description="Check whether a password appears in known exposures using a privacy-preserving lookup." kicker="EXPOSURE INTELLIGENCE / HIBP" status="K-ANONYMITY" />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
        <motion.section variants={itemVariants} className="overflow-hidden rounded-2xl border border-dark-border bg-dark-card">
          <div className="analysis-grid border-b border-dark-border px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="tool-page-icon flex h-10 w-10 items-center justify-center rounded-xl"><Fingerprint size={20} /></div>
              <div><p className="text-[10px] uppercase tracking-[0.16em] text-gray-500">Private lookup</p><h2 className="mt-1 text-base font-semibold text-gray-100">Check a password</h2></div>
            </div>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); handleCheckBreach(); }} className="p-6 sm:p-8">
            <label htmlFor="breach-password" className="mb-2 block text-xs font-medium text-gray-400">Password to check</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <input
                  id="breach-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setResult(null);
                    setError('');
                    setProtocolStep(0);
                    setSha1Prefix('');
                  }}
                  placeholder="Enter password to check"
                  className="min-w-0 w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 pr-12 text-gray-100"
                />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button type="submit" disabled={loading || !password} className="tool-page-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-50">
                {loading ? <span className="animate-spin">↻</span> : <Search size={17} />}{loading ? 'Checking…' : 'Check exposure'} <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[11px] text-gray-600"><Lock size={13} className="tool-page-accent" /> HIBP receives only a five-character hash prefix.</p>
              <button type="button" onClick={handleClear} className="text-xs text-gray-500 hover:text-gray-200">Clear input</button>
            </div>
            {error && <p role="alert" className="mt-4 text-xs text-rose-300">{error}</p>}
          </form>
          {result && (
            <div className={`mx-6 mb-6 rounded-xl border p-5 sm:mx-8 sm:mb-8 sm:p-6 ${result.is_leaked ? 'border-rose-300/30 bg-rose-300/[0.06]' : 'border-neon-green/30 bg-neon-green/[0.06]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="flex items-start gap-3">
                  {result.is_leaked ? <AlertCircle className="mt-0.5 text-rose-300" size={22} /> : <CheckCircle className="mt-0.5 text-neon-green" size={22} />}
                  <div><p className="text-[10px] uppercase tracking-[0.16em] text-gray-500">Lookup result</p><h3 className={`mt-1 text-xl font-semibold ${result.is_leaked ? 'text-rose-200' : 'text-neon-green'}`}>{result.is_leaked ? 'Exposure found' : 'No exposure found'}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-gray-400">{result.message}</p></div>
                </div>
                {result.breach_count !== undefined && <div className="min-w-28 border-l border-dark-border pl-5"><p className="text-[10px] uppercase tracking-wide text-gray-500">Known matches</p><p className="mt-1 text-2xl font-semibold text-gray-100">{result.breach_count.toLocaleString()}</p></div>}
              </div>
              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-dark-border/70 pt-4 text-xs"><p><span className="text-gray-600">Severity </span><span className="text-gray-300">{result.severity?.toUpperCase() || 'UNKNOWN'}</span></p><p><span className="text-gray-600">Source </span><span className="text-gray-300">{result.source}</span></p></div>
            </div>
          )}
        </motion.section>

        <motion.aside variants={itemVariants} className="rounded-2xl border border-dark-border bg-dark-bg p-5 sm:p-6">
          <div className="flex items-center justify-between"><p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Lookup protocol</p><Shield size={18} className="tool-page-accent" /></div>
          <ol className="mt-6 space-y-0">
            {[
              ['01', 'Hash locally', 'The password is converted to a SHA-1 hash.'],
              ['02', 'Send prefix only', 'Only the first five hash characters are used for the query.'],
              ['03', 'Match privately', 'The remaining comparison happens in the app.'],
            ].map(([number, title, detail], index) => (
              <li key={number} className="relative flex gap-3 pb-6 last:pb-0">
                {index < 2 && <span className="absolute bottom-0 left-[14px] top-8 w-px bg-dark-border" />}
                <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[9px] transition-colors ${protocolStep >= index + 1 ? 'border-neon-green/40 bg-neon-green/[0.08] text-neon-green' : 'border-dark-border bg-dark-bg text-gray-600'}`}>{number}</span>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-medium ${protocolStep >= index + 1 ? 'text-gray-200' : 'text-gray-500'}`}>{title}</p>
                  <p className="mt-1 text-[11px] leading-5 text-gray-500">{detail}</p>
                  {index === 1 && sha1Prefix && <p aria-live="polite" className="mt-2 rounded-md border border-neon-green/15 bg-neon-green/[0.04] px-2 py-1.5 font-mono text-[10px] text-neon-green">{protocolStep === 3 ? 'Prefix sent: ' : 'Prefix prepared: '}{sha1Prefix}…</p>}
                </div>
              </li>
            ))}
          </ol>
          {loading && <p role="status" aria-live="polite" className="mt-2 font-mono text-[10px] text-neon-green">LOOKUP IN PROGRESS…</p>}
          <div className="mt-6 rounded-lg border border-dark-border bg-dark-card p-3 text-[10px] leading-5 text-gray-600">Avoid entering a password you currently use for an important account.</div>
        </motion.aside>
      </div>
    </motion.div>
  );
};

export default BreachChecker;
