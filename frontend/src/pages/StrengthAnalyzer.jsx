import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, TrendingUp, AlertCircle, CheckCircle, ArrowUpRight, ShieldCheck, Clock3, Fingerprint, Lightbulb } from 'lucide-react';
import axios from 'axios';
import { useQuickTest } from '../contexts/QuickTestContext';
import ToolPageHeader from '../components/ToolPageHeader';
import { evaluateLocalStrength, formatCrackTimeAtRate } from '../utils/passwordMetrics';

const StrengthAnalyzer = () => {
  const { quickTestPassword, setQuickTestPassword } = useQuickTest();
  const [password, setPassword] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzeAsType, setAnalyzeAsType] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!quickTestPassword) return;
    setPassword(quickTestPassword);
    setResult(null);
    setQuickTestPassword('');
  }, [quickTestPassword, setQuickTestPassword]);

  const handleAnalyze = async () => {
    if (!password) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/analyze', { password });
      setResult(response.data);
    } catch (error) {
      console.error('Error analyzing password:', error);
      setError('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPassword('');
    setResult(null);
    setError('');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };
  const localPreview = password ? evaluateLocalStrength(password) : null;
  const previewData = result || (analyzeAsType ? localPreview : null);
  const scoreColor = previewData?.score < 50 ? '#e38c91' : previewData?.score < 75 ? '#e0ae73' : '#58c99f';

  return (
    <motion.div
      data-tone="mint"
      className="tool-page mx-auto max-w-7xl space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <ToolPageHeader title="Strength lab" icon={Activity} description="Measure resilience, randomness, and known exposure signals." kicker="ENTROPY ANALYSIS / 02" status="LOCAL SCORE MODEL" />

      <motion.form variants={itemVariants} onSubmit={(event) => { event.preventDefault(); handleAnalyze(); }} className="flex flex-col gap-3 rounded-2xl border border-dark-border bg-dark-card p-5 sm:flex-row sm:items-end sm:p-6">
        <div className="min-w-0 flex-1">
          <label htmlFor="strength-password" className="mb-2 block text-xs font-medium text-gray-400">Password sample</label>
          <input id="strength-password" type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setResult(null); }} placeholder="Enter a password to analyze" className="w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 text-gray-100" />
        </div>
        <label className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-dark-border px-3 py-2 text-xs text-gray-400">
          <input type="checkbox" checked={analyzeAsType} onChange={(event) => setAnalyzeAsType(event.target.checked)} className="h-4 w-4 accent-neon-green" />
          Analyze as I type
        </label>
        <button type="submit" disabled={loading || !password} className="tool-page-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-50">{loading ? 'Scoring…' : 'Run analysis'} <ArrowUpRight size={16} /></button>
        <button type="button" onClick={handleClear} className="rounded-lg border border-dark-border px-5 py-3 text-sm text-gray-400 hover:bg-dark-hover">Clear</button>
      </motion.form>
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}

      {result ? (
        <motion.div variants={itemVariants} className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <section className="analysis-grid flex flex-col items-center justify-center rounded-2xl border border-dark-border bg-dark-card p-7">
            <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Overall resilience</p>
            <div className="relative mt-6 flex h-52 w-52 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160" role="img" aria-label={`Strength score ${result.score} out of 100`}>
                <circle cx="80" cy="80" r="66" fill="none" stroke="#293740" strokeWidth="8" />
                <motion.circle cx="80" cy="80" r="66" fill="none" stroke={scoreColor} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 66}`} initial={{ strokeDashoffset: 2 * Math.PI * 66 }} animate={{ strokeDashoffset: 2 * Math.PI * 66 * (1 - result.score / 100) }} transition={{ duration: 0.8 }} />
              </svg>
              <div className="absolute text-center"><p className="text-5xl font-semibold tracking-tight text-gray-100">{result.score}</p><p className="mt-1 text-xs text-gray-500">out of 100</p></div>
            </div>
            <p className="mt-5 text-lg font-semibold" style={{ color: scoreColor }}>{result.label}</p>
            <p className="mt-1 text-xs text-gray-500">Strength assessment</p>
          </section>

          <div className="space-y-5">
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-dark-border bg-dark-card p-5">
                <div className="flex items-center justify-between"><p className="text-xs uppercase tracking-wide text-gray-500">Entropy</p><TrendingUp className="tool-page-accent" size={17} /></div>
                <p className="mt-4 text-3xl font-semibold text-gray-100">{result.entropy}<span className="ml-2 text-sm font-normal text-gray-500">bits</span></p>
                <p className="mt-2 text-xs text-gray-600">Estimated randomness of this sample</p>
              </div>
              <div className="rounded-2xl border border-dark-border bg-dark-card p-5">
                <div className="flex items-center justify-between"><p className="text-xs uppercase tracking-wide text-gray-500">Breach status</p><ShieldCheck className="tool-page-accent" size={17} /></div>
                <div className="mt-4 flex items-center gap-2">
                  {result.leaked_check?.is_leaked ? <AlertCircle className="text-rose-300" size={20} /> : <CheckCircle className="text-neon-green" size={20} />}
                  <p className={`text-xl font-semibold ${result.leaked_check?.is_leaked ? 'text-rose-200' : 'text-neon-green'}`}>{result.leaked_check?.is_leaked ? 'Exposure found' : 'No exposure found'}</p>
                </div>
                <p className="mt-2 text-xs text-gray-600">{result.leaked_check?.source}</p>
              </div>
            </section>
            <section className="rounded-2xl border border-dark-border bg-dark-card p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Next steps</p><h2 className="mt-1 text-base font-semibold text-gray-100">Recommendations</h2></div><Activity size={18} className="text-gray-600" /></div>
              {result.feedback?.length ? (
                <ul className="mt-5 divide-y divide-dark-border">
                  {result.feedback.map((item, idx) => <li key={idx} className="flex items-start gap-3 py-3 text-sm leading-6 text-gray-300"><span className="tool-page-accent mt-0.5 font-mono text-xs">{String(idx + 1).padStart(2, '0')}</span><span>{item}</span></li>)}
                </ul>
              ) : <p className="mt-4 text-sm text-gray-500">No recommendations were returned.</p>}
            </section>
            <div className="flex items-start gap-3 rounded-xl border border-dark-border bg-dark-bg px-4 py-3 text-xs leading-5 text-gray-500"><TrendingUp className="tool-page-accent mt-0.5 shrink-0" size={15} /><span>Time-to-crack estimates are illustrative. Real-world attack cost depends on hashing method and attacker resources.</span></div>
          </div>
        </motion.div>
      ) : previewData ? (
        <motion.section variants={itemVariants} aria-live="polite" className="grid gap-4 xl:grid-cols-[250px_minmax(0,1fr)]">
          <div className="analysis-grid flex flex-col items-center justify-center rounded-2xl border border-dark-border bg-dark-card p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gray-500">Overall score</p>
            <div className="relative mt-4 flex h-36 w-36 items-center justify-center rounded-full p-2" style={{ background: `conic-gradient(${scoreColor} ${previewData.score}%, rgba(255,255,255,0.07) 0)` }}>
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-dark-card"><span className="font-mono text-4xl text-gray-100">{previewData.score}</span><span className="text-[10px] text-gray-500">/ 100</span></div>
            </div>
            <p className="mt-3 text-xs font-medium" style={{ color: scoreColor }}>{previewData.label}</p>
            {!result && <p className="mt-2 text-center text-[9px] text-gray-600">Local estimate · breach check not run</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-dark-border bg-dark-card p-4">
              <div className="flex items-center justify-between"><p className="text-[9px] font-semibold uppercase tracking-wide text-gray-500">Entropy bits</p><TrendingUp size={14} className="text-neon-green" /></div>
              <p className="mt-3 font-mono text-2xl text-gray-100">{previewData.entropy}<span className="ml-1 text-xs text-gray-500">bits</span></p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-dark-hover"><div className="h-full rounded-full bg-neon-green" style={{ width: `${Math.min(100, previewData.entropy / 128 * 100)}%` }} /></div>
            </section>

            <section className="rounded-2xl border border-dark-border bg-dark-card p-4">
              <div className="flex items-center justify-between"><p className="text-[9px] font-semibold uppercase tracking-wide text-gray-500">Character pool</p><Fingerprint size={14} className="text-neon-green" /></div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {previewData.characterPool.map((group) => <span key={group.label} className={`rounded-md border px-2 py-1.5 text-[9px] ${group.enabled ? 'border-neon-green/20 bg-neon-green/[0.04] text-gray-300' : 'border-dark-border bg-dark-bg/40 text-gray-600'}`}>{group.label} <span className="float-right font-mono">{group.enabled ? 'ON' : '—'}</span></span>)}
              </div>
            </section>

            <section className="rounded-2xl border border-dark-border bg-dark-card p-4 sm:col-span-2">
              <div className="flex items-center justify-between"><p className="text-[9px] font-semibold uppercase tracking-wide text-gray-500">Crack-time estimates</p><Clock3 size={14} className="text-neon-green" /></div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[['10K guesses/sec', 10_000], ['10B guesses/sec', 10_000_000_000], ['1T guesses/sec', 1_000_000_000_000]].map(([label, rate]) => <div key={label} className="rounded-lg border border-dark-border bg-dark-bg/50 p-3"><p className="text-[9px] text-gray-600">{label}</p><p className="mt-1 font-mono text-xs text-gray-300">{formatCrackTimeAtRate(previewData.entropy, rate)}</p></div>)}
              </div>
            </section>

            <section className="rounded-2xl border border-dark-border bg-dark-card p-4 sm:col-span-2">
              <div className="flex items-center gap-2"><Lightbulb size={14} className="text-neon-green" /><p className="text-[9px] font-semibold uppercase tracking-wide text-gray-500">Improvement suggestions</p></div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {previewData.feedback.slice(0, 4).map((item, index) => <li key={item} className="flex gap-2 text-[10px] leading-4 text-gray-400"><span className="font-mono text-gray-600">0{index + 1}</span>{item}</li>)}
              </ul>
              {!result && <p className="mt-3 border-t border-dark-border pt-2 text-[9px] text-gray-600">Live score and suggestions are estimated locally. Run analysis for the breach lookup.</p>}
            </section>
          </div>
        </motion.section>
      ) : (
        <motion.section variants={itemVariants} aria-label="Strength analysis preview" className="grid gap-4 xl:grid-cols-[250px_minmax(0,1fr)]">
          <div className="analysis-grid flex flex-col items-center justify-center rounded-2xl border border-dark-border bg-dark-card p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gray-500">Overall score</p>
            <div className="mt-4 flex h-36 w-36 items-center justify-center rounded-full border-[8px] border-dark-hover"><span className="font-mono text-4xl text-gray-600">—</span></div>
            <p className="mt-3 text-xs text-gray-600">Awaiting sample</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-dark-border bg-dark-card p-4 opacity-65"><p className="text-[9px] uppercase tracking-wide text-gray-600">Entropy bits</p><div className="skeleton-bar mt-4 h-7 w-24 rounded" /><div className="skeleton-bar mt-3 h-1 w-full rounded" /></section>
            <section className="rounded-2xl border border-dark-border bg-dark-card p-4 opacity-65"><p className="text-[9px] uppercase tracking-wide text-gray-600">Character pool breakdown</p><div className="mt-4 grid grid-cols-2 gap-2">{[1, 2, 3, 4].map((item) => <div key={item} className="skeleton-bar h-7 rounded" />)}</div></section>
            <section className="rounded-2xl border border-dark-border bg-dark-card p-4 opacity-65 sm:col-span-2"><p className="text-[9px] uppercase tracking-wide text-gray-600">Crack-time estimates / 3 attack speeds</p><div className="mt-4 grid gap-2 sm:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="skeleton-bar h-14 rounded-lg" />)}</div></section>
            <section className="rounded-2xl border border-dark-border bg-dark-card p-4 opacity-65 sm:col-span-2"><p className="text-[9px] uppercase tracking-wide text-gray-600">Improvement suggestions</p><div className="mt-4 space-y-2">{[1, 2].map((item) => <div key={item} className="skeleton-bar h-3 w-4/5 rounded" />)}</div></section>
          </div>
        </motion.section>
      )}
    </motion.div>
  );
};

export default StrengthAnalyzer;
