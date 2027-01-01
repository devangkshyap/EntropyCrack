import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ToolPageHeader from '../components/ToolPageHeader';
import { useQuickTest } from '../contexts/QuickTestContext';
import { estimateEntropy, formatCrackTime } from '../utils/passwordMetrics';
import {
  Sparkles as KeywordBoostIcon,
  GitCompare,
  Activity,
  History,
  HelpCircle,
  Clock,
  Layers,
  BarChart3,
  Radar,
  Settings as SettingsIcon,
  FileText,
  ArrowUpRight,
  CheckCircle2,
  Fingerprint,
  ShieldCheck,
  Eye,
  EyeOff,
  Clock3,
  Check,
  CalendarDays,
  Download,
  Upload,
  X,
} from 'lucide-react';

const PageTemplate = ({ title, icon: Icon, description, children, tone = 'mint', kicker = 'SECURITY WORKSPACE', status = 'WORKSPACE' }) => {
  return (
    <motion.div
      className="tool-page mx-auto max-w-7xl space-y-8"
      data-tone={tone}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <ToolPageHeader title={title} icon={Icon} description={description} kicker={kicker} status={status} />

      <div>
        {children}
      </div>
    </motion.div>
  );
};

const parsePasswordFile = (content, isCsv) => {
  const values = content.replace(/^\uFEFF/, '').split(/\r?\n/).map((line) => {
    if (!isCsv || !line.trim().startsWith('"')) return isCsv ? line.split(',')[0] : line;

    let value = '';
    const quoted = line.trim();
    for (let index = 1; index < quoted.length; index += 1) {
      if (quoted[index] === '"' && quoted[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (quoted[index] === '"') {
        break;
      } else {
        value += quoted[index];
      }
    }
    return value;
  }).filter((value) => value.trim());

  if (isCsv && /^(password|passphrase|credential)$/i.test((values[0] || '').trim())) {
    values.shift();
  }
  return values;
};

export const KeywordBoost = () => {
  const [keyword, setKeyword] = useState('');
  const [showKeyword, setShowKeyword] = useState(false);
  const [minLength, setMinLength] = useState(14);
  const [transforms, setTransforms] = useState({
    leetspeak: false,
    randomSymbols: false,
    addNumbers: false,
    titleCase: false,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!keyword.trim()) {
      setError('Please enter a keyword');
      return;
    }

    setLoading(true);
    setError('');
    try {
      let transformedKeyword = keyword.trim();
      if (transforms.titleCase) {
        transformedKeyword = transformedKeyword.replace(/\b\w/g, (character) => character.toUpperCase());
      }
      if (transforms.leetspeak) {
        transformedKeyword = transformedKeyword.replace(/[aeiost]/gi, (character) => ({
          a: '@', e: '3', i: '1', o: '0', s: '$', t: '7',
        }[character.toLowerCase()]));
      }
      if (transforms.randomSymbols || transforms.addNumbers) {
        const random = new Uint32Array(1);
        crypto.getRandomValues(random);
        if (transforms.randomSymbols) transformedKeyword += ` ${'!@#$%^&*?'.charAt(random[0] % 9)}`;
        if (transforms.addNumbers) transformedKeyword += ` ${String(10 + (random[0] % 90))}`;
      }
      const response = await fetch('/generate/related', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: transformedKeyword, min_length: minLength })
      });
      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to generate password');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    }
    setLoading(false);
  };

  const handleClear = () => {
    setKeyword('');
    setShowKeyword(false);
    setMinLength(14);
    setTransforms({ leetspeak: false, randomSymbols: false, addNumbers: false, titleCase: false });
    setResult(null);
    setError('');
  };

  const transformationOptions = [
    ['leetspeak', 'Leetspeak (a→@)'],
    ['randomSymbols', 'Random Symbols'],
    ['addNumbers', 'Add Numbers'],
    ['titleCase', 'Title Case'],
  ];

  return (
    <PageTemplate
      title="Keyword Boost"
      icon={KeywordBoostIcon}
      description="Generate strong passwords based on your keywords"
      tone="violet"
      kicker="PASSPHRASE STUDIO"
      status="PRIVATE INPUT"
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.78fr)]">
        <section className="rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-8">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">01 / Input</p>
              <h2 className="mt-2 text-lg font-semibold text-gray-100">Start with a phrase</h2>
            </div>
            <Fingerprint className="tool-page-accent" size={24} />
          </div>
          <label htmlFor="keyword-input" className="mb-2 block text-xs font-medium uppercase tracking-wide text-gray-400">Base keyword</label>
          <div className="relative">
            <input
              id="keyword-input"
              name="security-keyword"
              type={showKeyword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="A phrase only you would know"
              value={keyword}
              onChange={(e) => { setKeyword(e.target.value); setResult(null); setError(''); }}
              className="w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 pr-20 text-base text-gray-100"
            />
            {keyword && <button type="button" onClick={() => { setKeyword(''); setResult(null); setError(''); }} aria-label="Clear base keyword" title="Clear keyword" className="absolute right-10 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200"><X size={15} /></button>}
            <button type="button" onClick={() => setShowKeyword((visible) => !visible)} aria-label={showKeyword ? 'Hide base keyword' : 'Show base keyword'} aria-pressed={showKeyword} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200">
              {showKeyword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium uppercase tracking-wide text-gray-400">Minimum length</label>
              <span className="tool-page-accent font-mono text-sm">{minLength} chars</span>
            </div>
            <input
              type="range"
              min="8"
              max="64"
              value={minLength}
              onChange={(e) => setMinLength(parseInt(e.target.value))}
              className="w-full accent-neon-green"
            />
            <div className="mt-1 flex justify-between text-[10px] text-gray-600"><span>8</span><span>64</span></div>
          </div>
          <div className="mt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">Transformations</p>
            <div className="flex flex-wrap gap-2">
              {transformationOptions.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={transforms[id]}
                  onClick={() => setTransforms((current) => ({ ...current, [id]: !current[id] }))}
                  className={`rounded-full border px-3 py-1.5 text-[10px] font-medium transition-colors ${transforms[id] ? 'border-neon-green/40 bg-neon-green/[0.08] text-neon-green' : 'border-dark-border bg-dark-bg/50 text-gray-500 hover:text-gray-300'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="tool-page-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? 'Building phrase...' : 'Create stronger version'} <ArrowUpRight size={16} />
            </button>
            <button
              onClick={handleClear}
              className="rounded-lg border border-dark-border px-5 py-3 text-sm text-gray-300 hover:bg-dark-hover"
            >
              Reset
            </button>
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
        </section>

        <aside className="generator-stage flex min-h-[340px] flex-col justify-between rounded-2xl border border-dark-border p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">02 / Result preview</p>
            <span className="rounded-full border border-dark-border bg-dark-bg/50 px-3 py-1 text-[10px] text-gray-400">PRIVATE</span>
          </div>
          {result ? (
            <div className="py-8">
              <p className="mb-3 text-xs uppercase tracking-wide text-gray-500">Generated password</p>
              <p className="break-all font-mono text-2xl leading-relaxed text-gray-100">{result.password}</p>
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-dark-border pt-5">
                <div><p className="text-[10px] uppercase text-gray-500">Strength</p><p className="mt-1 text-sm font-semibold text-gray-100">{result.label}</p></div>
                <div><p className="text-[10px] uppercase text-gray-500">Score</p><p className="mt-1 text-sm font-semibold text-gray-100">{result.score}/100</p></div>
                <div><p className="text-[10px] uppercase text-gray-500">Entropy</p><p className="mt-1 text-sm font-semibold text-gray-100">{result.entropy} bits</p></div>
              </div>
            </div>
          ) : (
            <div className="py-8" aria-label="Example result preview">
              <div className="mb-5 flex gap-2" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-neon-green/20" /><span className="h-2 w-2 rounded-full bg-neon-green/20" /><span className="h-2 w-2 rounded-full bg-neon-green/20" />
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600">Example transformation</p>
              <p className="mt-3 font-mono text-lg text-gray-600 sm:text-xl">coffee <span className="text-neon-green/40">→</span> <span className="text-gray-500">C0ff3e!#92_xK</span></p>
              <p className="mt-3 max-w-xs text-sm leading-6 text-gray-500">Your generated result is private to this session and appears here when ready.</p>
            </div>
          )}
          <div className="flex items-start gap-3 border-t border-dark-border pt-4 text-xs leading-5 text-gray-500">
            <Fingerprint className="tool-page-accent mt-0.5 shrink-0" size={15} />
            Choose a phrase that is memorable to you but not easy to guess.
          </div>
        </aside>
      </div>
    </PageTemplate>
  );
};

export const ComparePasswords = () => {
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCompare = async () => {
    if (!password1 || !password2) return;
    setLoading(true);
    try {
      const response = await fetch('/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password1, password2 })
      });
      const data = await response.json();
      if (response.ok) {
        setResult(data);
      }
    } catch (err) {
      console.error('Error comparing passwords:', err);
    }
    setLoading(false);
  };

  const handleClear = () => {
    setPassword1('');
    setPassword2('');
    setResult(null);
  };

  const candidateCard = (number, value, setValue) => (
    <label className="min-w-0 rounded-2xl border border-dark-border bg-dark-card p-5 sm:p-6">
      <span className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">Candidate {number}</span>
        <span className="tool-page-accent-surface flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-semibold">0{number}</span>
      </span>
      <input
        type="password"
        autoComplete="new-password"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setResult(null);
        }}
        placeholder={`Enter password ${number}`}
        aria-label={`Password ${number}`}
        className="mt-5 w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 text-gray-100"
      />
      <span className="mt-3 block text-xs text-gray-600">Input is evaluated in this session only.</span>
    </label>
  );

  const previews = result
    ? [result.password1, result.password2].map((candidate, index) => {
      const password = index === 0 ? password1 : password2;
      const characterVariety = [
        /[a-z]/.test(password),
        /[A-Z]/.test(password),
        /\d/.test(password),
        Array.from(password).some((character) => /[!-~]/.test(character) && !/[A-Za-z0-9]/.test(character)),
      ].filter(Boolean).length;
      return {
        label: `Candidate 0${index + 1}`,
        score: candidate?.score ?? 0,
        entropy: candidate?.entropy ?? estimateEntropy(password),
        crackTime: formatCrackTime(candidate?.entropy ?? estimateEntropy(password)),
        characterVariety,
      };
    })
    : null;

  return (
    <PageTemplate
      title="Compare Passwords"
      icon={GitCompare}
      description="Compare two passwords side by side"
      tone="blue"
      kicker="SIDE-BY-SIDE REVIEW"
      status="SESSION ONLY"
    >
      <div className="space-y-6">
        <div className="compare-password-grid grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6">
          {candidateCard(1, password1, setPassword1)}
          <span aria-hidden="true" className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-neon-green/20 bg-neon-green/[0.06] font-mono text-[10px] font-semibold text-neon-green">VS</span>
          {candidateCard(2, password2, setPassword2)}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={handleCompare}
            disabled={loading || !password1 || !password2}
            className="tool-page-primary inline-flex min-w-44 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Comparing...' : 'Run comparison'} <ArrowUpRight size={16} />
          </button>
          <button onClick={handleClear} className="rounded-lg border border-dark-border px-5 py-3 text-sm text-gray-300 hover:bg-dark-hover">Clear inputs</button>
        </div>
        {result && previews ? (
          <section className="overflow-hidden rounded-2xl border border-dark-border bg-dark-card">
            <div className="grid gap-px bg-dark-border md:grid-cols-2">
              {previews.map((candidate, index) => (
                <div key={candidate.label} className="bg-dark-card p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">{candidate.label}</p>
                    {result.winner === (index === 0 ? 'password1' : 'password2') && <span className="inline-flex items-center gap-1 rounded-full border border-neon-green/20 bg-neon-green/[0.06] px-2 py-1 text-[9px] font-medium text-neon-green"><CheckCircle2 size={11} /> WINNER</span>}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {[
                      ['Score', `${candidate.score}/100`],
                      ['Entropy bits', `${candidate.entropy} bits`],
                      ['Crack estimate', candidate.crackTime],
                      ['Character variety', `${candidate.characterVariety} / 4 groups`],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-dark-border bg-dark-bg/50 p-3">
                        <p className="text-[9px] uppercase tracking-wide text-gray-600">{label}</p>
                        <p className="mt-1 font-mono text-xs text-gray-200">{value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 h-1 overflow-hidden rounded-full bg-dark-hover"><div className="h-full rounded-full bg-neon-green" style={{ width: `${Math.max(0, Math.min(100, candidate.score))}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-dark-border px-6 py-4">
              <span className="text-xs uppercase tracking-wide text-gray-500">Result</span>
              <span className="text-sm font-semibold text-gray-100">
                {result.winner === 'tie' ? 'Scores are tied' : `Candidate ${result.winner === 'password1' ? '01' : '02'} has the higher score`}
              </span>
            </div>
          </section>
        ) : (
          <section aria-label="Comparison preview" className="grid gap-3 rounded-2xl border border-dashed border-dark-border bg-dark-bg/40 p-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['SCORE', '— / 100', ShieldCheck],
              ['ENTROPY', '— bits', Activity],
              ['CRACK TIME', '—', Clock3],
              ['CHARACTER VARIETY', '— / 4 groups', Fingerprint],
              ['WINNER', 'Awaiting comparison', Check],
            ].map(([label, value, Icon]) => (
              <div key={label} className="rounded-lg border border-dark-border/70 bg-dark-card/50 p-3 opacity-55">
                <div className="flex items-center justify-between"><p className="text-[9px] font-medium tracking-wide text-gray-500">{label}</p><Icon size={13} className="text-gray-600" /></div>
                <p className="mt-3 font-mono text-[11px] text-gray-400">{value}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </PageTemplate>
  );
};

export const SessionHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  React.useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('/history');
      const data = await response.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error('Error fetching history:', err);
    }
    setLoading(false);
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      try {
        await fetch('/history/clear', { method: 'POST' });
        setHistory([]);
      } catch (err) {
        console.error('Error clearing history:', err);
      }
    }
  };

  const scoreCategory = (score) => {
    if (score < 40) return 'weak';
    if (score < 70) return 'moderate';
    return 'strong';
  };
  const filteredHistory = history.filter((entry) => filter === 'all' || scoreCategory(Number(entry.score) || 0) === filter);
  const averageScore = history.length
    ? Math.round(history.reduce((total, entry) => total + (Number(entry.score) || 0), 0) / history.length)
    : 0;
  const lowestScore = history.length ? Math.min(...history.map((entry) => Number(entry.score) || 0)) : 0;
  const breachedCount = history.filter((entry) => entry.breached === true).length;
  const hasUnknownBreachStatus = history.some((entry) => typeof entry.breached !== 'boolean');

  return (
    <PageTemplate
      title="Session History"
      icon={History}
      description="View your password analysis history"
      tone="cyan"
      kicker="PRIVATE AUDIT LOG"
    >
      <section className="overflow-hidden rounded-2xl border border-dark-border bg-dark-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dark-border px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            <div className="tool-page-icon flex h-12 w-12 items-center justify-center rounded-xl">
              <History size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Current session</p>
              <p className="mt-1 text-xl font-semibold text-gray-100">{history.length}<span className="ml-2 text-sm font-normal text-gray-500">of 10 recent records</span></p>
            </div>
          </div>
          <button onClick={handleClearHistory} disabled={loading || !history.length} className="rounded-lg border border-dark-border px-4 py-2 text-xs font-medium text-gray-400 hover:border-rose-400/40 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40">
            Clear session history
          </button>
        </div>
        {loading ? (
          <div className="p-8 text-sm text-gray-500">Loading session records…</div>
        ) : history.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Fingerprint className="tool-page-accent mx-auto" size={30} />
            <p className="mt-4 text-sm font-medium text-gray-200">No analysis records yet</p>
            <p className="mt-1 text-xs text-gray-500">Run an analysis to create the first entry in this session log.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/strength-analyzer" className="tool-page-primary rounded-lg px-4 py-2.5 text-xs font-semibold">Analyze a password</Link>
              <Link to="/batch-analysis" className="rounded-lg border border-dark-border px-4 py-2.5 text-xs font-semibold text-gray-300 hover:border-neon-green/40 hover:text-gray-100">Run Batch Scan</Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="grid gap-3 border-b border-dark-border p-4 sm:grid-cols-3 sm:px-6">
              <div className="rounded-lg border border-dark-border bg-dark-bg/50 p-3"><p className="text-[10px] uppercase tracking-wide text-gray-500">Session avg score</p><p className="mt-1 font-mono text-xl text-gray-100">{averageScore}<span className="text-xs text-gray-500">/100</span></p></div>
              <div className="rounded-lg border border-dark-border bg-dark-bg/50 p-3"><p className="text-[10px] uppercase tracking-wide text-gray-500">Lowest score</p><p className="mt-1 font-mono text-xl text-gray-100">{lowestScore}<span className="text-xs text-gray-500">/100</span></p></div>
              <div className="rounded-lg border border-dark-border bg-dark-bg/50 p-3"><p className="text-[10px] uppercase tracking-wide text-gray-500">Total breached</p><p className="mt-1 font-mono text-xl text-rose-300">{breachedCount}</p>{hasUnknownBreachStatus && <p className="text-[9px] text-gray-600">Some earlier records lack breach status.</p>}</div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dark-border px-5 py-3 sm:px-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Filter by strength</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter history by strength">
                {[['all', 'All'], ['weak', 'Weak'], ['moderate', 'Moderate'], ['strong', 'Strong']].map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-full border px-3 py-1.5 text-[10px] font-medium ${filter === value ? 'border-neon-green/40 bg-neon-green/10 text-neon-green' : 'border-dark-border text-gray-500 hover:text-gray-200'}`}>{label}</button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-dark-bg/50 text-[10px] uppercase tracking-[0.14em] text-gray-500">
                  <tr><th className="px-6 py-3 font-medium">Record</th><th className="px-6 py-3 font-medium">Score</th><th className="px-6 py-3 font-medium">Entropy</th><th className="px-6 py-3 font-medium">Recorded at</th></tr>
                </thead>
                <tbody className="divide-y divide-dark-border">
                  {filteredHistory.map((entry, idx) => (
                    <tr key={`${entry.timestamp}-${idx}`} className="hover:bg-dark-hover/40">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-200">{entry.label || 'Password analysis'}</p>
                        <p className="mt-1 font-mono text-[10px] text-gray-600">SHA-256 · {entry.password_hash}</p>
                      </td>
                      <td className="px-6 py-4"><span className="tool-page-accent font-mono text-sm">{entry.score}<span className="text-gray-600">/100</span></span></td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-400">{entry.entropy} bits</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{new Date(entry.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filteredHistory.length && <p className="px-6 py-10 text-center text-sm text-gray-500">No {filter} passwords in this session.</p>}
            </div>
          </div>
        )}
      </section>
    </PageTemplate>
  );
};

export const PasswordQuiz = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    loadQuiz();
  }, []);

  const loadQuiz = async () => {
    try {
      const response = await fetch('/quiz/generate', { method: 'POST' });
      const data = await response.json();
      setQuestions(data.questions);
    } catch (err) {
      console.error('Error loading quiz:', err);
    }
    setLoading(false);
  };

  const handleAnswer = (selectedIndex) => {
    const question = questions[currentQuestion];
    setSelectedAnswer(selectedIndex);
    if (selectedIndex === question.correct) {
      setScore((currentScore) => currentScore + 1);
    }
    setAnswered(true);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setAnswered(false);
      setSelectedAnswer(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = async () => {
    setCurrentQuestion(0);
    setScore(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setFinished(false);
    setLoading(true);
    await loadQuiz();
  };

  if (loading || questions.length === 0) return <PageTemplate title="Password Quiz" icon={HelpCircle} description="Test your password security knowledge"><p className="text-gray-400">Loading quiz...</p></PageTemplate>;

  const question = questions[currentQuestion];
  const isComplete = finished;
  const isLastQuestion = currentQuestion === questions.length - 1;
  const scorePercent = Math.round((score / questions.length) * 100);
  const securityRank = scorePercent >= 80
    ? 'Cryptographer'
    : scorePercent >= 60
      ? 'Security Analyst'
      : scorePercent >= 40
        ? 'Security Apprentice'
        : 'Security Novice';

  return (
    <PageTemplate
      title="Password Quiz"
      icon={HelpCircle}
      description="Test your password security knowledge"
      tone="orange"
      kicker="KNOWLEDGE CHECK"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-8">
          {isComplete ? (
            <div className="py-8 text-center">
              <div className="tool-page-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full"><CheckCircle2 size={30} /></div>
              <p className="tool-page-accent mt-6 text-xs font-semibold uppercase tracking-[0.16em]">Assessment complete</p>
              <h2 className="mt-2 text-3xl font-semibold text-gray-100">{score} <span className="text-lg text-gray-500">/ {questions.length} correct</span></h2>
              <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-neon-green/20 bg-neon-green/[0.06] px-4 py-2">
                <ShieldCheck size={15} className="text-neon-green" />
                <span className="text-xs text-gray-400">Security rank</span>
                <span className="text-sm font-semibold text-gray-100">{securityRank}</span>
              </div>
              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-400">You answered {scorePercent}% correctly. Retake the quiz to reinforce practical security habits.</p>
              <button onClick={handleRestart} className="tool-page-primary mt-7 rounded-lg px-5 py-3 text-sm font-semibold">Retake Quiz</button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4">
                <p className="tool-page-accent text-xs font-semibold uppercase tracking-[0.16em]">Question {String(currentQuestion + 1).padStart(2, '0')}</p>
                <p className="font-mono text-xs text-gray-500">{String(currentQuestion + 1).padStart(2, '0')} <span className="text-gray-700">/</span> {String(questions.length).padStart(2, '0')}</p>
              </div>
              <h2 className="mt-6 max-w-2xl text-2xl font-medium leading-9 text-gray-100">{question.question}</h2>
              <div className="mt-7 space-y-3">
                {question.options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => !answered && handleAnswer(idx)}
                    disabled={answered}
                    className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left text-sm transition-colors ${
                      answered
                        ? idx === question.correct
                          ? 'border-neon-green/50 bg-neon-green/10 text-gray-100'
                          : idx === selectedAnswer
                            ? 'border-rose-400/50 bg-rose-400/10 text-rose-100'
                            : 'border-dark-border bg-dark-bg/40 text-gray-500'
                        : 'border-dark-border bg-dark-bg/40 text-gray-300 transition-all hover:-translate-y-0.5 hover:border-neon-green/40 hover:bg-dark-hover'
                    }`}
                  >
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dark-border font-mono text-xs ${answered && idx === question.correct ? 'border-neon-green/40 text-neon-green' : answered && idx === selectedAnswer ? 'border-rose-400/40 text-rose-300' : 'text-gray-500'}`}>{String.fromCharCode(65 + idx)}</span>
                    {option}
                    {answered && idx === question.correct && <CheckCircle2 className="ml-auto shrink-0 text-neon-green" size={18} />}
                    {answered && idx === selectedAnswer && idx !== question.correct && <span className="ml-auto shrink-0 text-xs font-semibold text-rose-300">Not quite</span>}
                  </button>
                ))}
              </div>
              {answered && (
                <div className="mt-5 rounded-xl border border-dark-border bg-dark-hover/60 p-4">
                  <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${selectedAnswer === question.correct ? 'text-neon-green' : 'text-rose-300'}`}>{selectedAnswer === question.correct ? 'Correct · Why this matters' : 'Review · Why this matters'}</p>
                  <p className="mt-2 text-sm leading-6 text-gray-300">{question.explanation}</p>
                </div>
              )}
              {answered && (
                <button onClick={handleNext} className="tool-page-primary mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold">
                  {isLastQuestion ? 'View Results →' : 'Next Question →'}
                </button>
              )}
            </>
          )}
        </section>
        <aside className="rounded-2xl border border-dark-border bg-dark-bg p-5">
          <div className="flex items-end justify-between">
            <div><p className="text-[10px] uppercase tracking-[0.16em] text-gray-500">Your score</p><p className="mt-2 text-3xl font-semibold text-gray-100">{score}<span className="ml-1 text-sm font-normal text-gray-500">/{questions.length}</span></p></div>
            <HelpCircle className="tool-page-accent mb-1" size={20} />
          </div>
          <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-dark-hover">
            <div className="tool-page-primary h-full transition-all" style={{ width: `${(score / questions.length) * 100}%` }} />
          </div>
          <div className="mt-7 space-y-2">
            {questions.map((item, index) => (
              <div key={item.id || index} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs ${index === currentQuestion ? 'bg-dark-hover text-gray-100' : index < currentQuestion ? 'text-neon-green' : 'text-gray-600'}`}>
                <span className="font-mono">{String(index + 1).padStart(2, '0')}</span>
                <span>{index < currentQuestion ? 'Completed' : index === currentQuestion ? 'In progress' : 'Up next'}</span>
              </div>
            ))}
          </div>
          <p className="mt-7 border-t border-dark-border pt-4 text-xs leading-5 text-gray-500">Choose one answer. You’ll see an explanation before moving on.</p>
        </aside>
      </div>
    </PageTemplate>
  );
};

export const PasswordAgeCalculator = () => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [createdDate, setCreatedDate] = useState('');
  const [accountType, setAccountType] = useState('standard');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCalculate = async () => {
    if (!password || !createdDate) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/age-calculator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, created_date: createdDate, account_type: accountType })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not build the rotation schedule.');
      setResult(data);
    } catch (err) {
      console.error('Error calculating age:', err);
      setError(err.message || 'Could not build the rotation schedule.');
    }
    setLoading(false);
  };

  const handleClear = () => {
    setPassword('');
    setShowPassword(false);
    setCreatedDate('');
    setResult(null);
    setError('');
  };

  const lifecycleStatus = result?.days_until_change <= 0
    ? { label: 'Rotate Now', badge: 'bg-rose-400/10 text-rose-300', dot: 'bg-rose-400' }
    : result?.days_until_change <= 30
      ? { label: 'Review Soon', badge: 'bg-amber-400/10 text-amber-300', dot: 'bg-amber-400' }
      : { label: 'Fresh / Safe', badge: 'bg-neon-green/10 text-neon-green', dot: 'bg-neon-green' };
  const dueDate = result?.next_change_date?.slice(0, 10);
  const reviewDate = dueDate ? new Date(`${dueDate}T12:00:00`) : null;
  if (reviewDate && result.recommended_interval > 30) reviewDate.setDate(reviewDate.getDate() - 30);
  const reviewDateValue = reviewDate ? [
    reviewDate.getFullYear(),
    String(reviewDate.getMonth() + 1).padStart(2, '0'),
    String(reviewDate.getDate()).padStart(2, '0'),
  ].join('-') : '';
  const formatLifecycleDate = (value) => value
    ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';
  const downloadCalendarReminder = () => {
    if (!dueDate) return;
    const endDate = new Date(`${dueDate}T12:00:00`);
    endDate.setDate(endDate.getDate() + 1);
    const formatIcsDate = (date) => [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('');
    const icsDate = new Date();
    const icsTimestamp = icsDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const calendar = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EntropyCrack//Password Rotation Reminder//EN',
      'BEGIN:VEVENT',
      `UID:entropycrack-${dueDate}@local`,
      `DTSTAMP:${icsTimestamp}`,
      `DTSTART;VALUE=DATE:${dueDate.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${formatIcsDate(endDate)}`,
      'SUMMARY:Review password rotation',
      'DESCRIPTION:Review and update this credential if needed. No password is included in this reminder.',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'entropycrack-rotation-reminder.ics';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <PageTemplate
      title="Password Age Calculator"
      icon={Clock}
      description="Calculate when you should change your passwords"
      tone="amber"
      kicker="CREDENTIAL LIFECYCLE"
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-7">
          <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Credential details</p>
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="age-password-input" className="mb-2 block text-xs font-medium text-gray-400">Password to evaluate</label>
              <div className="relative">
                <input
                  id="age-password-input"
                  name="age-password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setResult(null); }}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 pr-12 text-gray-100"
                />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-400">Created on</label>
                <input type="date" value={createdDate} onChange={(e) => { setCreatedDate(e.target.value); setResult(null); }} className="w-full rounded-lg border border-dark-border bg-dark-bg px-3 py-3 text-sm text-gray-200" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-400">Account sensitivity</label>
                <select value={accountType} onChange={(e) => { setAccountType(e.target.value); setResult(null); }} className="w-full rounded-lg border border-dark-border bg-dark-bg px-3 py-3 text-sm text-gray-200">
                  <option value="standard">Standard</option>
                  <option value="critical">Critical account</option>
                </select>
              </div>
            </div>
          </div>
          <div className="mt-7 flex gap-3 border-t border-dark-border pt-5">
            <button onClick={handleCalculate} disabled={loading || !password || !createdDate} className="tool-page-primary flex-1 rounded-lg px-5 py-3 text-sm font-semibold text-[#06120e] disabled:opacity-50">
              {loading ? 'Calculating schedule…' : 'Build rotation schedule'}
            </button>
            <button onClick={handleClear} className="rounded-lg border border-dark-border px-4 py-3 text-sm text-gray-400 hover:bg-dark-hover">Reset</button>
          </div>
          {error && <p role="alert" className="mt-4 text-xs text-rose-300">{error}</p>}
          <p className="mt-4 text-xs leading-5 text-gray-600">Use the estimate as a reminder, not a substitute for changing a password after a known exposure.</p>
        </section>
        <section className="relative overflow-hidden rounded-2xl border border-dark-border bg-dark-bg p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div><p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Rotation schedule</p><h2 className="mt-2 text-lg font-semibold text-gray-100">Credential lifecycle</h2></div>
            <Clock className="tool-page-accent" size={22} />
          </div>
          {result ? (
            <>
              <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
                <div><p className="text-xs text-gray-500">Current age</p><p className="mt-1 text-4xl font-semibold text-gray-100">{result.age_days}<span className="ml-2 text-sm font-normal text-gray-500">days</span></p></div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${lifecycleStatus.badge}`}>{lifecycleStatus.label}</span>
              </div>
              <div className="mt-7">
                <div className="relative h-2 rounded-full bg-dark-hover">
                  <div className="tool-page-primary h-2 rounded-full" style={{ width: `${Math.min((result.age_days / result.recommended_interval) * 100, 100)}%` }} />
                  <span className="absolute -top-1 h-4 w-px bg-gray-400" style={{ left: `${Math.min((result.age_days / result.recommended_interval) * 100, 100)}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-[10px] text-gray-600"><span>Created</span><span>{result.recommended_interval}-day guideline</span></div>
              </div>
              <div className="mt-8 grid gap-4 border-t border-dark-border pt-5 sm:grid-cols-2">
                <div><p className="text-xs text-gray-500">Recommended interval</p><p className="mt-1 text-lg font-semibold text-gray-100">{result.recommended_interval} days</p></div>
                <div><p className="text-xs text-gray-500">Next reminder</p><p className="mt-1 text-lg font-semibold text-gray-100">{new Date(result.next_change_date).toLocaleDateString()}</p></div>
              </div>
              <p className="mt-4 text-xs text-gray-500">{result.days_until_change} days until recommended change</p>
              <div className="mt-7 border-t border-dark-border pt-5">
                <div className="relative ml-2 border-l border-dark-border pl-7">
                  {[
                    { title: 'Password created', date: createdDate, detail: 'Starting point', dot: 'bg-neon-green' },
                    { title: 'Review checkpoint', date: reviewDateValue, detail: '30 days before the recommended change', dot: result.days_until_change <= 30 ? 'bg-amber-400' : 'bg-gray-600' },
                    { title: 'Next change date', date: dueDate, detail: lifecycleStatus.label, dot: lifecycleStatus.dot },
                  ].map((item, index) => (
                    <div key={item.title} className={`relative ${index < 2 ? 'pb-7' : ''}`}>
                      <span className={`absolute -left-[32px] top-1 h-2 w-2 rounded-full ring-4 ring-dark-bg ${item.dot}`} />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className={`text-sm font-medium ${index === 2 ? 'text-gray-200' : 'text-gray-400'}`}>{item.title}</p>
                        <time className="font-mono text-xs text-gray-300">{formatLifecycleDate(item.date)}</time>
                      </div>
                      <p className="mt-1 text-xs text-gray-600">{item.detail}</p>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={downloadCalendarReminder} className="tool-page-primary mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-[#06120e]">
                  <CalendarDays size={15} /> Set Calendar Reminder (.ics)
                </button>
              </div>
            </>
          ) : (
            <div className="mt-12">
              <div className="relative ml-2 border-l border-dark-border pl-7">
                <div className="relative pb-10"><span className="absolute -left-[32px] top-1 h-2 w-2 rounded-full bg-gray-600 ring-4 ring-dark-bg" /><p className="text-sm font-medium text-gray-300">Password created</p><p className="mt-1 text-xs text-gray-600">Starting point</p></div>
                <div className="relative pb-10"><span className="absolute -left-[32px] top-1 h-2 w-2 rounded-full bg-gray-700 ring-4 ring-dark-bg" /><p className="text-sm font-medium text-gray-500">Recommended review</p><p className="mt-1 text-xs text-gray-600">Based on strength and account type</p></div>
                <div className="relative"><span className="absolute -left-[32px] top-1 h-2 w-2 rounded-full bg-gray-700 ring-4 ring-dark-bg" /><p className="text-sm font-medium text-gray-500">Next change date</p><p className="mt-1 text-xs text-gray-600">Your suggested reminder</p></div>
              </div>
            </div>
          )}
        </section>
      </div>
    </PageTemplate>
  );
};

export const BatchAnalysis = () => {
  const [passwords, setPasswords] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [maskLines, setMaskLines] = useState(false);
  const [draggingFile, setDraggingFile] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = React.useRef(null);

  const handleAnalyze = async () => {
    const pwList = passwords.split('\n').filter(p => p.trim());
    if (pwList.length === 0) return;
    if (pwList.length > 100) {
      setError('The batch limit is 100 passwords. Remove extra lines before scanning.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch('/batch-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passwords: pwList })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Batch scan failed.');
      setResult(data);
    } catch (err) {
      console.error('Error analyzing batch:', err);
      setError(err.message || 'Batch scan failed.');
    }
    setLoading(false);
  };

  const handleFile = async (file) => {
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!['txt', 'csv'].includes(extension)) {
      setError('Choose a .TXT or .CSV file.');
      return;
    }
    if (file.size > 1024 * 1024) {
      setError('The upload must be smaller than 1 MB.');
      return;
    }
    try {
      const contents = await file.text();
      const values = parsePasswordFile(contents, extension === 'csv');
      if (!values.length) throw new Error('The selected file contains no password rows.');
      if (values.length > 100) throw new Error('The file has more than 100 password rows.');
      setPasswords(values.join('\n'));
      setResult(null);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not read the selected file.');
    }
  };

  const handleClear = () => {
    setPasswords('');
    setResult(null);
    setError('');
    setMaskLines(false);
  };

  const passwordCount = passwords.split('\n').filter((value) => value.trim()).length;
  const samplePasswords = ['Sample-only-Harbor-27!', 'Demo-Quartz-Lantern-84#', 'Test-phrase-Maple-630?'];

  return (
    <PageTemplate
      title="Batch Password Analysis"
      icon={Layers}
      description="Analyze multiple passwords at once"
      tone="blue"
      kicker="BULK SCAN"
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="overflow-hidden rounded-2xl border border-dark-border bg-[#10191f]">
          <div className="flex items-center justify-between border-b border-dark-border px-5 py-4">
            <div><p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Input file</p><p className="mt-1 text-sm font-medium text-gray-200">One password per line</p></div>
            <span className="rounded-md border border-dark-border px-2 py-1 font-mono text-[10px] text-gray-500">{String(passwordCount).padStart(2, '0')} / 100</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
            <button type="button" onClick={() => { setPasswords(samplePasswords.join('\n')); setResult(null); setError(''); }} className="text-xs font-medium text-neon-green underline decoration-neon-green/30 underline-offset-4 hover:text-emerald-300">Load Sample List</button>
            <div className="flex flex-wrap gap-2">
              <input ref={fileInputRef} type="file" accept=".txt,.csv,text/plain,text/csv" className="hidden" onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = ''; }} />
              <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-md border border-dark-border px-3 py-2 text-xs font-medium text-gray-300 hover:border-neon-green/40 hover:text-gray-100"><Upload size={14} /> Upload .TXT / .CSV</button>
              <button type="button" aria-pressed={maskLines} onClick={() => setMaskLines((masked) => !masked)} className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${maskLines ? 'border-neon-green/40 bg-neon-green/10 text-neon-green' : 'border-dark-border text-gray-400 hover:text-gray-200'}`}><Eye size={14} /> {maskLines ? 'Lines masked' : 'Mask lines'}</button>
            </div>
          </div>
          <div
            className={`relative mt-3 border-y border-dark-border ${draggingFile ? 'bg-neon-green/[0.04]' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setDraggingFile(true); }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDraggingFile(false); }}
            onDrop={(event) => { event.preventDefault(); setDraggingFile(false); handleFile(event.dataTransfer.files?.[0]); }}
          >
            <div className="pointer-events-none absolute bottom-0 left-0 top-0 w-10 border-r border-dark-border bg-dark-bg/50 pt-4 text-center font-mono text-xs leading-[1.9rem] text-gray-700">
              {Array.from({ length: Math.max(6, Math.min(passwordCount, 12)) }, (_, index) => <span key={index} className="block">{String(index + 1).padStart(2, '0')}</span>)}
            </div>
            <textarea
              value={passwords}
              onChange={(e) => { setPasswords(e.target.value); setResult(null); setError(''); }}
              placeholder="Paste a list here…"
              rows={8}
              aria-label="Batch password list"
              className={`w-full resize-y border-0 bg-transparent py-4 pl-14 pr-4 font-mono text-sm leading-[1.9rem] focus:ring-0 ${maskLines && passwords ? 'text-transparent caret-neon-green' : 'text-gray-200'}`}
            />
            {maskLines && passwords && <pre aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-all py-4 pl-14 pr-4 font-mono text-sm leading-[1.9rem] text-gray-200">{passwords.split('\n').map((line) => Array.from(line, () => '•').join('')).join('\n')}</pre>}
            {draggingFile && <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-dark-bg/70 text-xs font-medium text-neon-green">Drop a .TXT or .CSV file to load it</div>}
          </div>
          {error && <p role="alert" className="px-5 pt-3 text-xs text-rose-300">{error}</p>}
          <div className="flex items-center justify-between gap-4 border-t border-dark-border px-5 py-4">
            <p className="max-w-xs text-[10px] leading-4 text-gray-500">Inputs are sent to this app for analysis; results show truncated hashes only. Use sample data, never active credentials.</p>
            <div className="flex shrink-0 gap-2">
              <button onClick={handleClear} className="rounded-md px-3 py-2 text-xs text-gray-500 hover:text-gray-200">Clear</button>
              <button onClick={handleAnalyze} disabled={loading || !passwords.trim()} className="tool-page-primary rounded-md px-4 py-2 text-xs font-semibold text-[#06120e] disabled:opacity-50">{loading ? 'Scanning…' : 'Run batch scan'}</button>
            </div>
          </div>
        </section>
        <section className="space-y-4">
          {result ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Scanned', value: result.statistics.total },
                  { label: 'Average', value: result.statistics.average_score },
                  { label: 'Weak', value: result.statistics.weak },
                  { label: 'Exposed', value: result.statistics.leaked },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-dark-border bg-dark-card p-4">
                    <p className="text-[10px] uppercase tracking-wide text-gray-500">{stat.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-gray-100">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="overflow-hidden rounded-xl border border-dark-border bg-dark-card">
                <div className="flex items-center justify-between border-b border-dark-border px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Scan results</p>
                  <p className="text-[10px] text-gray-600">Hash fragments only</p>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-dark-border">
                  {result.results.map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3"><span className="font-mono text-[10px] text-gray-600">{String(idx + 1).padStart(2, '0')}</span><span className="truncate font-mono text-xs text-gray-500">{entry.password_hash}</span></div>
                      <div className="flex shrink-0 items-center gap-3"><span className="text-xs text-gray-400">{entry.label}</span><span className="tool-page-accent font-mono text-xs">{entry.score}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="analysis-grid flex min-h-[300px] flex-col justify-between rounded-2xl border border-dark-border bg-dark-card p-6">
              <div className="tool-page-accent flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><Layers size={16} /> Batch analysis queue</div>
              <div><p className="text-5xl font-semibold tracking-tight text-gray-100">{String(passwordCount).padStart(2, '0')}<span className="ml-2 text-lg text-gray-600">entries</span></p><p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">Paste up to 100 passwords to compare their strength scores and breach exposure in one pass.</p></div>
              <div className="flex items-center justify-between border-t border-dark-border pt-4 text-[10px] uppercase tracking-wide text-gray-600"><span>Strength scoring</span><span>Exposure lookup</span><span>Summary</span></div>
            </div>
          )}
        </section>
      </div>
    </PageTemplate>
  );
};

export const Reports = () => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [report, setReport] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [historyError, setHistoryError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  React.useEffect(() => {
    let active = true;
    fetch('/history')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (active) setSessionHistory(Array.isArray(data.history) ? data.history : []);
      })
      .catch((err) => {
        console.error('Could not load session history for export:', err);
        if (active) setHistoryError('Session summary export is unavailable right now.');
      });
    return () => { active = false; };
  }, []);

  const generateReport = async () => {
    if (!password) {
      setError('Please enter a password');
      return;
    }
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const { createLocalSecurityReport } = await import('../utils/reportExport');
      const data = await createLocalSecurityReport(password);
      setReport(data);
      if (data.breach_status.status === 'unavailable') {
        setNotice(`${data.breach_status.message} Strength, entropy, and policy checks were still calculated locally.`);
      }
    } catch (err) {
      console.error('Error generating report:', err);
      setError(err.message || 'Could not create the local report.');
    }
    setLoading(false);
  };

  const startAnotherReport = () => {
    setReport(null);
    setPassword('');
    setShowPassword(false);
    setError('');
    setNotice('');
  };
  const exportPdf = () => {
    import('../utils/reportExport').then(({ downloadSecurityReportPdf }) => {
      downloadSecurityReportPdf(report);
      setError('');
    }).catch((err) => {
      console.error('Could not export report PDF:', err);
      setError('Could not create the PDF report. Please try again.');
    });
  };
  const exportJson = () => {
    import('../utils/reportExport').then(({ downloadReportJson }) => {
      downloadReportJson(report);
      setError('');
    }).catch((err) => {
      console.error('Could not export report JSON:', err);
      setError('Could not create the JSON export. Please try again.');
    });
  };
  const exportSessionSummary = () => {
    import('../utils/reportExport').then(({ downloadSessionSummaryPdf }) => {
      downloadSessionSummaryPdf(sessionHistory);
      setHistoryError('');
    }).catch((err) => {
      console.error('Could not export session summary:', err);
      setHistoryError('Could not create the session summary PDF.');
    });
  };

  return (
    <PageTemplate
      title="Reports"
      icon={BarChart3}
      description="Generate comprehensive security reports"
      tone="violet"
      kicker="SECURITY REPORT"
    >
      <div className="grid gap-6 xl:grid-cols-2">
        <aside className="rounded-2xl border border-dark-border bg-dark-card p-5">
          <div className="tool-page-accent flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><FileText size={16} /> Report subject</div>
          <label htmlFor="report-password" className="mb-2 mt-6 block text-xs font-medium text-gray-400">Password</label>
          <div className="relative">
            <input
              id="report-password"
              name="report-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter password to review"
              className="w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 pr-20 text-sm text-gray-100"
              disabled={Boolean(report)}
            />
            {!report && password && <button type="button" onClick={() => { setPassword(''); setError(''); }} aria-label="Clear report password" title="Clear password" className="absolute right-10 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200"><X size={15} /></button>}
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} disabled={Boolean(report)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200 disabled:opacity-40">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="mt-3 text-xs leading-5 text-gray-500">Strength, score, and hash are computed in this browser. HIBP receives only a five-character SHA-1 prefix; this app never receives the password.</p>
          {error && <p role="alert" className="mt-4 text-xs text-rose-300">{error}</p>}
          {!report ? (
            <button onClick={generateReport} disabled={loading || !password} className="tool-page-primary mt-6 w-full rounded-lg px-4 py-3 text-sm font-semibold text-[#06120e] disabled:opacity-50">
              {loading ? 'Preparing report…' : 'Generate report'}
            </button>
          ) : (
            <button onClick={startAnotherReport} className="mt-6 w-full rounded-lg border border-dark-border px-4 py-3 text-sm text-gray-300 hover:bg-dark-hover">
              Start another report
            </button>
          )}
          {sessionHistory.length > 1 ? (
            <button type="button" onClick={exportSessionSummary} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dark-border px-4 py-3 text-xs font-medium text-gray-300 hover:border-neon-green/40 hover:text-gray-100">
              <Download size={14} /> Export Session Summary (PDF)
            </button>
          ) : historyError ? (
            <p role="status" className="mt-3 text-[10px] text-gray-600">{historyError}</p>
          ) : null}
          {historyError && sessionHistory.length > 1 && <p role="status" className="mt-2 text-[10px] text-rose-300">{historyError}</p>}
        </aside>

        {report ? (
          <article className="overflow-hidden rounded-2xl border border-dark-border bg-dark-card">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dark-border px-6 py-5">
              <div><p className="text-[10px] uppercase tracking-[0.16em] text-gray-500">Password security assessment</p><h2 className="mt-1 text-xl font-semibold text-gray-100">Executive summary</h2></div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${report.executive_summary.verdict === 'Pass' ? 'bg-neon-green/10 text-neon-green' : 'bg-amber-400/10 text-amber-300'}`}>{report.executive_summary.verdict}</span>
                <button type="button" onClick={exportPdf} className="tool-page-primary inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#06120e]"><Download size={14} /> Download PDF Report</button>
                <button type="button" onClick={exportJson} aria-label="Export report as JSON" title="Export JSON" className="inline-flex items-center gap-1.5 rounded-lg border border-dark-border px-3 py-2 text-xs font-medium text-gray-300 hover:border-neon-green/40 hover:text-gray-100"><FileText size={14} /> JSON</button>
              </div>
            </div>
            {notice && <p role="status" className="border-b border-amber-400/20 bg-amber-400/[0.04] px-6 py-3 text-xs text-amber-200">{notice}</p>}
            {error && <p role="alert" className="border-b border-rose-400/20 px-6 py-3 text-xs text-rose-300">{error}</p>}
            <div className="grid gap-6 p-6 lg:grid-cols-[190px_minmax(0,1fr)]">
              <div className="flex flex-col items-center justify-center border-b border-dark-border pb-6 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
                <div className="flex h-36 w-36 items-center justify-center rounded-full p-2" style={{ background: `conic-gradient(var(--tool-accent) ${report.executive_summary.score}%, #293740 0)` }}>
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-dark-card"><span className="text-4xl font-semibold text-gray-100">{report.executive_summary.score}</span><span className="text-xs text-gray-500">out of 100</span></div>
                </div>
                <p className="mt-4 text-xs uppercase tracking-wide text-gray-500">Overall score</p>
                <p className="mt-1 text-sm font-semibold text-gray-200">{report.executive_summary.label}</p>
                <p className="mt-3 max-w-[170px] break-all text-center font-mono text-[9px] text-gray-600">SHA-256 · {report.password_hash}...</p>
              </div>
              <div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Entropy', value: `${report.detailed_analysis.entropy} bits` },
                    { label: 'Unique chars', value: report.detailed_analysis.unique_characters },
                    { label: 'Length', value: report.detailed_analysis.length },
                    { label: 'Strength grade', value: report.executive_summary.label },
                  ].map((item) => <div key={item.label} className="rounded-lg border border-dark-border bg-dark-bg/60 p-3"><p className="text-[10px] uppercase text-gray-600">{item.label}</p><p className="mt-2 text-sm font-semibold text-gray-100">{item.value}</p></div>)}
                </div>
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <section>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Character mix</h3>
                    <div className="mt-3 space-y-2">
                      {Object.entries(report.detailed_analysis.character_types).map(([type, count]) => <div key={type} className="flex items-center justify-between border-b border-dark-border/70 pb-2 text-xs"><span className="capitalize text-gray-500">{type}</span><span className="font-mono text-gray-200">{count}</span></div>)}
                    </div>
                  </section>
                  <section>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">NIST / OWASP policy checklist</h3>
                    <div className="mt-3 space-y-2">
                      {report.compliance.map((item) => <div key={item.name} className="flex items-center justify-between gap-3 border-b border-dark-border/70 pb-2 text-xs"><span className="text-gray-500">{item.name}</span><span className={item.passed ? 'shrink-0 text-neon-green' : 'shrink-0 text-amber-300'}>{item.passed ? 'MEETS' : 'REVIEW'}</span></div>)}
                    </div>
                  </section>
                </div>
                <section className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-dark-border bg-dark-bg/60 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Estimated crack time</h3>
                    <div className="mt-3 space-y-2">
                      {[
                        ['Online throttled', report.crack_resistance.online_throttled],
                        ['Offline GPU rig', report.crack_resistance.offline_gpu_rig],
                        ['Massive cluster', report.crack_resistance.massive_cluster],
                      ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-2 border-b border-dark-border/70 pb-2 text-xs"><span className="text-gray-500">{label}</span><span className="font-mono text-gray-200">{value}</span></div>)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-dark-border bg-dark-bg/60 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Breach exposure</h3>
                    <p className={`mt-3 text-sm font-semibold ${report.breach_status.status === 'clear' ? 'text-neon-green' : report.breach_status.status === 'exposed' ? 'text-rose-300' : 'text-amber-300'}`}>{report.breach_status.status === 'clear' ? 'No match found' : report.breach_status.status === 'exposed' ? 'Exposure found' : 'Lookup unavailable'}</p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">{report.breach_status.message}</p>
                    <p className="mt-2 text-[10px] text-gray-600">{report.breach_status.source}</p>
                  </div>
                </section>
                <section className="mt-5 rounded-lg border border-dark-border bg-dark-bg/60 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Actionable recommendations</h3>
                  <ul className="mt-3 space-y-2">{report.recommendations.map((item, index) => <li key={`${index}-${item}`} className="flex gap-2 text-xs leading-5 text-gray-300"><span className="text-neon-green">›</span>{item}</li>)}</ul>
                  <p className="mt-3 text-[10px] leading-4 text-gray-600">Policy checks are heuristic baselines, not formal compliance certification.</p>
                </section>
              </div>
            </div>
          </article>
        ) : (
          <div className="analysis-grid min-h-[400px] rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-7">
            <div className="flex items-center justify-between"><span className="tool-page-accent text-xs font-semibold uppercase tracking-[0.16em]">Report preview</span><span className="rounded-full border border-neon-green/20 px-2.5 py-1 text-[9px] font-mono text-neon-green">CLIENT-SIDE</span></div>
            <div className="mt-6 grid gap-4 md:grid-cols-[180px_minmax(0,1fr)]">
              <div className="flex flex-col items-center justify-center rounded-xl border border-dark-border bg-dark-bg/60 p-5">
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-[8px] border-dark-hover"><span className="font-mono text-2xl text-gray-700">—</span></div>
                <p className="mt-3 text-[10px] uppercase tracking-wide text-gray-600">Score gauge</p>
                <div className="mt-4 h-2 w-full animate-pulse rounded bg-dark-hover" />
              </div>
              <div className="space-y-4">
                <section className="rounded-xl border border-dark-border bg-dark-bg/60 p-4">
                  <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Breach status</p><span className="h-2 w-2 rounded-full bg-dark-hover" /></div>
                  <div className="mt-3 h-3 w-2/3 animate-pulse rounded bg-dark-hover" /><div className="mt-2 h-2 w-full animate-pulse rounded bg-dark-hover/60" />
                </section>
                <section className="rounded-xl border border-dark-border bg-dark-bg/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Policy checklist</p>
                  {[1, 2, 3].map((item) => <div key={item} className="mt-3 flex items-center justify-between"><div className="h-2 w-3/5 animate-pulse rounded bg-dark-hover" /><div className="h-2 w-12 animate-pulse rounded bg-dark-hover/70" /></div>)}
                </section>
              </div>
            </div>
            <p className="mt-5 border-t border-dark-border pt-4 text-xs leading-5 text-gray-600">The password stays in this browser. Only a five-character SHA-1 prefix is sent to HIBP for its k-anonymity lookup.</p>
          </div>
        )}
      </div>
    </PageTemplate>
  );
};

export const AttackVisualization = () => {
  const [vizData, setVizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quickTestSummary, setQuickTestSummary] = useState(null);
  const { quickTestPassword, setQuickTestPassword } = useQuickTest();

  React.useEffect(() => {
    fetchVizData();
  }, []);

  React.useEffect(() => {
    if (!quickTestPassword) return;
    const entropy = estimateEntropy(quickTestPassword);
    setQuickTestSummary({
      length: Array.from(quickTestPassword).length,
      entropy,
      crackTime: formatCrackTime(entropy),
    });
    setQuickTestPassword('');
  }, [quickTestPassword, setQuickTestPassword]);

  const fetchVizData = async () => {
    try {
      const response = await fetch('/attack-viz/data');
      const data = await response.json();
      setVizData(data);
    } catch (err) {
      console.error('Error fetching visualization data:', err);
    }
    setLoading(false);
  };

  if (loading) return <PageTemplate title="Attack Visualization" icon={Radar} description="Visualize different attack methods"><p className="text-gray-400">Loading...</p></PageTemplate>;

  return (
    <PageTemplate
      title="Attack Visualization"
      icon={Radar}
      description="Visualize different attack methods"
      tone="rose"
      kicker="THREAT MODEL"
    >
      <div className="space-y-5">
        {quickTestSummary && (
          <section aria-live="polite" className="dashboard-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:p-5">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-neon-green">Local quick-test context</p>
              <h2 className="mt-1 text-sm font-semibold text-gray-100">Estimated attack window</h2>
              <p className="mt-1 text-[11px] text-gray-500">{quickTestSummary.length} characters · {quickTestSummary.entropy.toFixed(0)} bits · password not sent to this visualization</p>
            </div>
            <p className="font-mono text-sm text-gray-200">{quickTestSummary.crackTime}</p>
          </section>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-dark-border bg-dark-card px-6 py-5">
          <div><p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Attack surface map</p><h2 className="mt-2 text-lg font-semibold text-gray-100">Three common approaches</h2></div>
          <p className="max-w-md text-xs leading-5 text-gray-500">A conceptual walkthrough only. The values below describe example techniques, not a live attack.</p>
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          {vizData && Object.entries(vizData).map(([attackType, details], attackIndex) => (
            <article key={attackType} className="overflow-hidden rounded-2xl border border-dark-border bg-dark-card">
              <div className="analysis-grid border-b border-dark-border p-5">
                <div className="flex items-center justify-between">
                  <span className="tool-page-accent font-mono text-xs">METHOD / 0{attackIndex + 1}</span>
                  <Radar className="text-gray-600" size={18} />
                </div>
                <h3 className="mt-5 text-lg font-semibold capitalize text-gray-100">{attackType.replace(/_/g, ' ')}</h3>
                <p className="mt-2 min-h-10 text-xs leading-5 text-gray-500">{details.description}</p>
              </div>
              <div className="p-5">
                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Process</p>
                <ol className="space-y-0">
                  {details.steps.map((step, index) => (
                    <li key={index} className="relative flex gap-3 pb-4 last:pb-0">
                      {index < details.steps.length - 1 && <span className="absolute bottom-0 left-[11px] top-6 w-px bg-dark-border" />}
                      <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-dark-border bg-dark-bg font-mono text-[9px] text-gray-500">{String(index + 1).padStart(2, '0')}</span>
                      <span className="pt-1 text-xs leading-5 text-gray-400">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="grid grid-cols-2 border-t border-dark-border bg-dark-bg/50">
                <div className="border-r border-dark-border p-4"><p className="text-[9px] uppercase tracking-wide text-gray-600">Complexity</p><p className="mt-2 font-mono text-xs text-gray-300">{details.complexity}</p></div>
                <div className="p-4"><p className="text-[9px] uppercase tracking-wide text-gray-600">Typical speed</p><p className="mt-2 text-xs leading-4 text-gray-300">{details.typical_speed}</p></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageTemplate>
  );
};

export const Settings = () => {
  const [activeSection, setActiveSection] = useState('security-settings');
  const [settings, setSettings] = useState({
    hibp_enabled: localStorage.getItem('hibp_enabled') !== 'false',
    theme: localStorage.getItem('theme') || 'dark',
    notifications_enabled: localStorage.getItem('notifications_enabled') !== 'false',
    auto_generate: localStorage.getItem('auto_generate') !== 'false'
  });
  const [saved, setSaved] = useState(false);

  const handleToggle = (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    localStorage.setItem(key, newSettings[key]);
  };

  const handleThemeChange = (theme) => {
    const newSettings = { ...settings, theme };
    setSettings(newSettings);
    localStorage.setItem('theme', theme);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const navigateToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    setActiveSection(sectionId);
    section.scrollIntoView({ behavior: 'smooth', block: 'center' });
    section.focus({ preventScroll: true });
  };

  return (
    <PageTemplate
      title="Settings"
      icon={SettingsIcon}
      description="Customize your security preferences"
      tone="mint"
      kicker="PREFERENCES"
    >
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-dark-border bg-dark-bg p-4">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600">Configuration</p>
          <button type="button" onClick={() => navigateToSection('security-settings')} aria-current={activeSection === 'security-settings' ? 'location' : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${activeSection === 'security-settings' ? 'bg-dark-hover text-gray-200' : 'text-gray-500 hover:bg-dark-hover hover:text-gray-200'}`}><ShieldCheck size={16} className={activeSection === 'security-settings' ? 'tool-page-accent' : ''} /> Security</button>
          <button type="button" onClick={() => navigateToSection('appearance-settings')} aria-current={activeSection === 'appearance-settings' ? 'location' : undefined} className={`mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${activeSection === 'appearance-settings' ? 'bg-dark-hover text-gray-200' : 'text-gray-500 hover:bg-dark-hover hover:text-gray-200'}`}><SettingsIcon size={16} className={activeSection === 'appearance-settings' ? 'tool-page-accent' : ''} /> Appearance</button>
          <div className="mt-5 border-t border-dark-border pt-4">
            <p className="px-3 text-[10px] uppercase tracking-wide text-gray-600">This browser</p>
            <p className="mt-2 px-3 text-xs leading-5 text-gray-500">Preferences are stored in local storage on this device.</p>
          </div>
        </aside>
        <div className="space-y-5 pb-40">
          <section id="security-settings" tabIndex={-1} className="scroll-mt-24 overflow-hidden rounded-2xl border border-dark-border bg-dark-card">
            <div className="border-b border-dark-border px-5 py-4 sm:px-6">
              <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">01 / Security</p>
              <h2 className="mt-1 text-base font-semibold text-gray-100">Analysis preferences</h2>
            </div>
            <div className="divide-y divide-dark-border px-5 sm:px-6">
              {[
                { key: 'hibp_enabled', title: 'HIBP breach checks', description: 'Check passwords against the Pwned Passwords dataset.' },
                { key: 'notifications_enabled', title: 'Security notifications', description: 'Show notices when a check finishes.' },
                { key: 'auto_generate', title: 'Save analysis history', description: 'Keep the latest results in this session history.' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-5 py-5">
                  <div><p className="text-sm font-medium text-gray-200">{item.title}</p><p className="mt-1 text-xs leading-5 text-gray-500">{item.description}</p></div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings[item.key]}
                    aria-label={item.title}
                    onClick={() => handleToggle(item.key)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${settings[item.key] ? 'bg-neon-green' : 'bg-gray-700'}`}
                  >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${settings[item.key] ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </section>
          <section id="appearance-settings" tabIndex={-1} className="scroll-mt-24 rounded-2xl border border-dark-border bg-dark-card p-5 sm:p-6">
            <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">02 / Appearance</p>
            <h2 className="mt-1 text-base font-semibold text-gray-100">Color mode</h2>
            <p className="mt-1 text-xs text-gray-500">Choose the preferred appearance for this workspace.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {['dark', 'light', 'auto'].map((theme) => (
                <button
                  key={theme}
                  onClick={() => handleThemeChange(theme)}
                  aria-pressed={settings.theme === theme}
                  className={`rounded-xl border p-3 text-left transition-colors ${settings.theme === theme ? 'border-neon-green/50 bg-neon-green/10' : 'border-dark-border bg-dark-bg hover:border-gray-600'}`}
                >
                  <span className={`mb-3 block h-12 rounded-md border border-dark-border ${theme === 'light' ? 'bg-gray-200' : theme === 'auto' ? 'bg-gradient-to-r from-gray-200 via-gray-200 to-dark-bg' : 'bg-dark-hover'}`} />
                  <span className="text-xs font-medium capitalize text-gray-300">{theme === 'auto' ? 'System' : theme} mode</span>
                </button>
              ))}
            </div>
          </section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {saved && <motion.p role="status" className="text-sm text-neon-green" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Preferences saved.</motion.p>}
            <button onClick={handleSave} className="tool-page-primary ml-auto rounded-lg px-5 py-3 text-sm font-semibold">Save preferences</button>
          </div>
        </div>
      </div>
    </PageTemplate>
  );
};
