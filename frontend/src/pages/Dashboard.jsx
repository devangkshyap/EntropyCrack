import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Radar,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useQuickTest } from '../contexts/QuickTestContext';
import { estimateEntropy, formatCrackTime } from '../utils/passwordMetrics';

const scoreBand = (score) => {
  if (score < 50) return { label: 'Weak', color: '#e38c91' };
  if (score < 75) return { label: 'Moderate', color: '#e0ae73' };
  return { label: 'Strong', color: '#58c99f' };
};

const formatTimestamp = (value) => {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
};

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [quickPassword, setQuickPassword] = useState('');
  const [showQuickPassword, setShowQuickPassword] = useState(false);
  const { setQuickTestPassword } = useQuickTest();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        const response = await fetch('/history');
        if (!response.ok) {
          throw new Error(`History request failed (${response.status})`);
        }
        const data = await response.json();
        if (isMounted) setHistory(Array.isArray(data.history) ? data.history : []);
      } catch (error) {
        console.error('Error fetching session history:', error);
        if (isMounted) setLoadError('Session history is temporarily unavailable.');
      }
    };

    loadHistory();
    return () => {
      isMounted = false;
    };
  }, []);

  const quickMetrics = useMemo(() => {
    const entropy = estimateEntropy(quickPassword);
    return {
      entropy,
      crackTime: formatCrackTime(entropy),
      meterValue: Math.min(128, entropy),
    };
  }, [quickPassword]);

  const numericScores = history.map((entry) => {
    const score = Number(entry.score);
    return Number.isFinite(score) ? score : 0;
  });
  const averageScore = numericScores.length
    ? Math.round(numericScores.reduce((sum, score) => sum + score, 0) / numericScores.length)
    : null;
  const needsAttention = numericScores.filter((score) => score < 50).length;
  const strongPasswords = numericScores.filter((score) => score >= 75).length;
  const scoreColor = averageScore === null ? '#526168' : scoreBand(averageScore).color;
  const sparklineScores = numericScores.slice(0, 6).reverse();
  const recentAnalyses = history.slice(0, 10).map((entry, index) => {
    const score = Number(entry.score);
    const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0;
    const entropy = Number(entry.entropy);
    const band = scoreBand(safeScore);
    return {
      ...entry,
      index,
      score: safeScore,
      band,
      entropy: Number.isFinite(entropy) ? entropy : null,
      crackTime: Number.isFinite(entropy) ? formatCrackTime(entropy) : 'Unknown',
      timestampLabel: formatTimestamp(entry.timestamp),
      hashLabel: typeof entry.password_hash === 'string'
        ? `SHA-256 · ${entry.password_hash}`
        : 'Truncated hash unavailable',
    };
  });

  const sendQuickTest = (path) => {
    if (!quickPassword) return;
    setQuickTestPassword(quickPassword);
    navigate(path);
  };

  const quickTools = [
    {
      path: '/generator',
      label: 'Password generator',
      description: 'Build a stronger credential from scratch.',
      detail: 'CSPRNG · Diceware · Pronounceable',
      icon: KeyRound,
      tone: 'mint',
    },
    {
      path: '/strength-analyzer',
      label: 'Strength analysis',
      description: 'Inspect entropy, resilience, and weak points.',
      detail: 'Entropy · feedback · score model',
      icon: Activity,
      tone: 'violet',
    },
    {
      path: '/breach-checker',
      label: 'Breach check',
      description: 'Look for matches in known exposures.',
      detail: 'HIBP · k-anonymity · SHA-1 range',
      icon: Fingerprint,
      tone: 'blue',
    },
    {
      path: '/attack-viz',
      label: 'Attack visualization',
      description: 'Explore common password attack models.',
      detail: 'Dictionary · brute force · simulation',
      icon: Radar,
      tone: 'rose',
    },
  ];

  return (
    <div className="dashboard-page mx-auto max-w-7xl space-y-6 sm:space-y-8">
      <section className="command-hero dashboard-card relative isolate overflow-hidden rounded-2xl p-5 sm:p-7 xl:p-9">
        <div className="relative z-10 grid gap-7 xl:grid-cols-[minmax(0,1.05fr)_minmax(400px,0.95fr)] xl:items-center">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-neon-green/20 bg-neon-green/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-neon-green">
                <span className="h-1.5 w-1.5 rounded-full bg-neon-green shadow-[0_0_10px_rgba(88,201,159,0.8)]" />
                Session security / overview
              </span>
              <span className="font-mono text-[10px] text-gray-600">PRIVATE BY DEFAULT</span>
            </div>
            <h1 className="mt-5 text-3xl font-semibold leading-[1.08] tracking-tight text-gray-100 sm:text-5xl">
              Your password posture,<br className="hidden sm:block" /> at a glance.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-gray-400">
              A live readout of this session, with focused tools to test and improve your security.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-gray-500">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={14} className="text-neon-green" /> No password is stored in this overview</span>
              <span className="font-mono">HISTORY · {history.length.toString().padStart(2, '0')} / 10</span>
            </div>
          </div>

          <section aria-labelledby="quick-test-title" className="quick-test-panel dashboard-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-neon-green">
                  <Zap size={13} /> Local quick test
                </p>
                <h2 id="quick-test-title" className="mt-1.5 text-base font-semibold text-gray-100">Test without submitting</h2>
              </div>
              <span className="rounded-md border border-dark-border bg-dark-bg/70 px-2 py-1 font-mono text-[9px] text-gray-500">ON THIS DEVICE</span>
            </div>

            <form className="mt-4" onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="dashboard-quick-test" className="sr-only">Quick test password</label>
              <div className="relative">
                <input
                  id="dashboard-quick-test"
                  name="quick-test-password"
                  type={showQuickPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  autoCapitalize="none"
                  spellCheck="false"
                  value={quickPassword}
                  onChange={(event) => setQuickPassword(event.target.value)}
                  placeholder="Type a password to estimate"
                  className="!h-12 !w-full !rounded-lg !border-dark-border !bg-dark-bg/80 !py-3 !pl-4 !pr-20 font-mono !text-sm tracking-wide !text-gray-100 placeholder:!font-sans placeholder:!tracking-normal"
                  aria-describedby="quick-test-privacy"
                />
                {quickPassword && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickPassword('');
                      setShowQuickPassword(false);
                    }}
                    aria-label="Clear quick test password"
                    title="Clear password"
                    className="absolute right-10 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200"
                  >
                    <X size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowQuickPassword((visible) => !visible)}
                  aria-label={showQuickPassword ? 'Hide quick test password' : 'Show quick test password'}
                  aria-pressed={showQuickPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200"
                >
                  {showQuickPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </form>

            {quickPassword ? (
              <div className="mt-3" role="status" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px]">
                  <span className="font-mono text-gray-200">~{quickMetrics.entropy.toFixed(0)} bits entropy</span>
                  <span className="text-gray-500">Est. offline crack: <span className="font-mono text-gray-300">{quickMetrics.crackTime}</span></span>
                </div>
                <div
                  className="mt-2 h-1 overflow-hidden rounded-full bg-dark-hover"
                  role="meter"
                  aria-label="Estimated password entropy"
                  aria-valuemin={0}
                  aria-valuemax={128}
                  aria-valuenow={Math.round(quickMetrics.meterValue)}
                  aria-valuetext={`${quickMetrics.entropy.toFixed(0)} bits, estimated locally`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-300 via-neon-orange to-neon-green transition-[width] duration-300"
                    style={{ width: `${(quickMetrics.meterValue / 128) * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-3 text-[11px] text-gray-600">Your input stays in memory here until you choose a tool.</p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { path: '/strength-analyzer', label: 'Strength', icon: Activity },
                { path: '/breach-checker', label: 'Breach check', icon: Fingerprint },
                { path: '/attack-viz', label: 'Attack viz', icon: Radar },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.path}
                    type="button"
                    disabled={!quickPassword}
                    onClick={() => sendQuickTest(action.path)}
                    className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-dark-border bg-white/[0.02] px-2.5 py-2 text-[11px] font-medium text-gray-300 transition-colors hover:border-neon-green/30 hover:bg-neon-green/[0.06] hover:text-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Icon size={13} /> {action.label} <ArrowRight size={12} className="text-gray-600" />
                  </button>
                );
              })}
            </div>
            <p id="quick-test-privacy" className="mt-3 text-[10px] leading-4 text-gray-600">
              Estimate only; nothing is sent until you run a dedicated check.
            </p>
          </section>
        </div>
      </section>

      {loadError && (
        <p role="alert" className="rounded-lg border border-rose-300/25 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-100">
          {loadError}
        </p>
      )}

      <section aria-label="Session statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
        <article className="dashboard-card relative min-h-36 overflow-hidden rounded-2xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-400">In session history</p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-gray-100">{history.length}</p>
              <p className="mt-1 text-[11px] text-gray-600">Recent checks · max 10</p>
            </div>
            <span className="dashboard-icon-surface"><Activity size={17} /></span>
          </div>
          <div className="absolute bottom-4 right-5 flex h-9 items-end gap-1.5" role="img" aria-label={`Recent scores: ${sparklineScores.length ? sparklineScores.join(', ') : 'no checks yet'}`}>
            {(sparklineScores.length ? sparklineScores : [0, 0, 0, 0, 0, 0]).map((score, index) => (
              <span
                key={`${index}-${score}`}
                className={`w-1.5 rounded-t-sm ${sparklineScores.length ? 'bg-neon-green/70' : 'bg-dark-hover'}`}
                style={{ height: `${Math.max(12, score)}%` }}
              />
            ))}
          </div>
        </article>

        <article className="dashboard-card flex min-h-36 items-center gap-4 rounded-2xl p-4 sm:p-5">
          <div
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full p-[5px]"
            style={{ background: `conic-gradient(${scoreColor} ${averageScore ?? 0}%, rgba(255,255,255,0.07) 0)` }}
            role="img"
            aria-label={averageScore === null ? 'No average score yet' : `Average score ${averageScore} out of 100`}
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-dark-card">
              <span className="font-mono text-xl font-semibold leading-none text-gray-100">{averageScore ?? '—'}</span>
              <span className="mt-1 text-[8px] uppercase tracking-wider text-gray-600">avg</span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-400">Average score</p>
            <p className="mt-2 text-sm font-semibold text-gray-100">{averageScore === null ? 'No score yet' : `${scoreBand(averageScore).label} posture`}</p>
            <p className="mt-1 text-[11px] text-gray-600">Across {history.length} saved {history.length === 1 ? 'analysis' : 'analyses'}</p>
          </div>
        </article>

        <article className="dashboard-card min-h-36 rounded-2xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-400">Needs attention</p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-gray-100">{needsAttention}</p>
            </div>
            {needsAttention > 0
              ? <span className="mt-1 h-2.5 w-2.5 animate-pulse rounded-full bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.5)]" aria-label="Review needed" />
              : <span className="inline-flex items-center gap-1.5 rounded-full border border-neon-green/20 bg-neon-green/[0.06] px-2.5 py-1 text-[10px] font-medium text-neon-green"><BadgeCheck size={12} /> All clear</span>}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-600">
            {needsAttention > 0 ? <><AlertTriangle size={12} className="text-amber-300" /> Scores below 50</> : 'No weak scores in this session'}
          </p>
        </article>

        <article className="dashboard-card min-h-36 rounded-2xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-400">Strong scores</p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-gray-100">{strongPasswords}<span className="ml-2 text-sm font-normal text-gray-600">/ {history.length}</span></p>
            </div>
            <span className="dashboard-icon-surface text-neon-green"><ShieldCheck size={17} /></span>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-dark-hover" role="meter" aria-label="Strong analyses" aria-valuemin={0} aria-valuemax={history.length || 1} aria-valuenow={strongPasswords}>
            <div className="h-full rounded-full bg-neon-green transition-[width] duration-300" style={{ width: `${history.length ? (strongPasswords / history.length) * 100 : 0}%` }} />
          </div>
          <p className="mt-1.5 text-[10px] text-gray-600">Scores of 75 or higher</p>
        </article>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.75fr)]">
        <section aria-labelledby="security-tools-title">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600">Toolchain</p>
              <h2 id="security-tools-title" className="mt-1 text-lg font-semibold text-gray-100">Security tools</h2>
            </div>
            <span className="hidden font-mono text-[10px] text-gray-600 sm:inline">04 / READY</span>
          </div>
          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className={`dashboard-card dashboard-tool-card group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 tone-${tool.tone}`}
                >
                  <Icon className="tool-background-icon pointer-events-none absolute -right-2 -top-2 h-24 w-24" strokeWidth={1} aria-hidden="true" />
                  <div className="relative flex items-start justify-between gap-3">
                    <span className="dashboard-icon-surface"><Icon size={17} /></span>
                    <ArrowUpRight size={16} className="tool-arrow text-gray-600 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neon-green" />
                  </div>
                  <div className="relative mt-5">
                    <h3 className="text-sm font-semibold text-gray-100">{tool.label}</h3>
                    <p className="mt-1 text-[11px] text-gray-500">{tool.description}</p>
                    <p className="mt-3 font-mono text-[9px] tracking-wide text-gray-600">{tool.detail}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <aside className="dashboard-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="dashboard-icon-surface text-neon-green"><ShieldCheck size={18} /></span>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-neon-green">HIBP / K-ANONYMITY</p>
                <h2 className="mt-1 text-sm font-semibold text-gray-100">K-anonymity shield</h2>
              </div>
            </div>
            <Fingerprint size={18} className="text-gray-600" />
          </div>
          <p className="mt-3 text-[11px] leading-5 text-gray-500">Only a short SHA-1 prefix is sent to the breach service for a range lookup.</p>
          <ol aria-label="Breach lookup flow" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
            {[
              ['01', 'Password'],
              ['02', 'SHA-1 digest'],
              ['03', '5-char prefix'],
              ['04', 'Safe lookup'],
            ].map(([step, label], index) => (
              <li key={step} className="relative min-h-[68px] rounded-lg border border-dark-border bg-dark-bg/60 p-2.5">
                <span className="font-mono text-[9px] text-neon-green/80">{step}</span>
                <p className="mt-1 text-[10px] font-medium text-gray-300">{label}</p>
                {index < 3 && <ArrowRight size={11} className="absolute right-2 top-3 hidden text-gray-700 2xl:block" aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <p className="mt-3 border-t border-dark-border pt-3 text-[10px] leading-4 text-gray-600">
            The analysis service receives the password to perform checks; the external breach service receives only the 5-character hash prefix.
          </p>
        </aside>
      </div>

      <section className="dashboard-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-dark-border px-4 py-4 sm:px-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600">Session ledger</p>
            <h2 className="mt-1 text-base font-semibold text-gray-100">Recent analyses</h2>
            <p className="mt-1 text-[11px] text-gray-600">Truncated hashes only · latest {recentAnalyses.length} of up to 10</p>
          </div>
          <Link to="/history" className="inline-flex items-center gap-1.5 text-xs font-medium text-neon-green hover:text-neon-green/80">
            View full history <ArrowUpRight size={14} />
          </Link>
        </div>

        {recentAnalyses.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] text-left">
                <thead className="bg-white/[0.015] text-[9px] uppercase tracking-[0.14em] text-gray-600">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Analysis / hash</th>
                    <th scope="col" className="px-4 py-3 font-medium">Strength</th>
                    <th scope="col" className="px-4 py-3 font-medium">Entropy</th>
                    <th scope="col" className="px-4 py-3 font-medium">Est. crack time</th>
                    <th scope="col" className="px-4 py-3 font-medium">Timestamp</th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border/70">
                  {recentAnalyses.map((entry) => (
                    <tr key={`${entry.timestamp}-${entry.index}`} className="transition-colors hover:bg-white/[0.015]">
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-medium text-gray-300">Analysis {String(entry.index + 1).padStart(2, '0')}</p>
                        <code className="mt-1 block font-mono text-[10px] text-gray-600">{entry.hashLabel}</code>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex min-w-28 items-center gap-2.5">
                          <div className="h-1 w-14 overflow-hidden rounded-full bg-dark-hover"><div className="h-full rounded-full" style={{ width: `${entry.score}%`, backgroundColor: entry.band.color }} /></div>
                          <span className="text-[10px]" style={{ color: entry.band.color }}>{entry.band.label}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-gray-300">{entry.entropy === null ? '—' : `${entry.entropy} bits`}</td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-gray-400">{entry.crackTime}</td>
                      <td className="px-4 py-3.5 font-mono text-[10px] text-gray-500"><time dateTime={entry.timestamp}>{entry.timestampLabel}</time></td>
                      <td className="px-5 py-3.5 text-right"><span className="rounded-md border border-dark-border bg-dark-bg px-2 py-1 font-mono text-[10px] text-gray-200">{entry.score}/100</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-dark-border/70 md:hidden">
              {recentAnalyses.map((entry) => (
                <li key={`${entry.timestamp}-${entry.index}`} className="space-y-3 px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-300">Analysis {String(entry.index + 1).padStart(2, '0')}</p>
                      <code className="mt-1 block truncate font-mono text-[10px] text-gray-600">{entry.hashLabel}</code>
                    </div>
                    <span className="shrink-0 rounded-md border border-dark-border bg-dark-bg px-2 py-1 font-mono text-[10px] text-gray-200">{entry.score}/100</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px]">
                    <span className="flex items-center gap-2" style={{ color: entry.band.color }}><span className="h-1 w-10 overflow-hidden rounded-full bg-dark-hover"><span className="block h-full rounded-full" style={{ width: `${entry.score}%`, backgroundColor: entry.band.color }} /></span>{entry.band.label}</span>
                    <span className="font-mono text-gray-400">{entry.entropy === null ? '—' : `${entry.entropy} bits`}</span>
                    <span className="text-gray-500">Crack: <span className="font-mono text-gray-300">{entry.crackTime}</span></span>
                    <time className="text-right font-mono text-gray-600" dateTime={entry.timestamp}>{entry.timestampLabel}</time>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-dark-border bg-dark-bg text-gray-500"><Sparkles size={18} /></span>
            <h3 className="mt-3 text-sm font-medium text-gray-300">Your session ledger is clear</h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-gray-600">Run a strength analysis to add a score, entropy estimate, and truncated hash here. Your password is never shown in this table.</p>
            <Link to="/strength-analyzer" className="mt-4 inline-flex items-center gap-2 rounded-lg border border-neon-green/20 bg-neon-green/[0.06] px-3 py-2 text-xs font-medium text-neon-green hover:bg-neon-green/[0.1]">
              Analyze a password <ArrowUpRight size={14} />
            </Link>
          </div>
        )}
      </section>

      <p className="text-center text-[10px] leading-4 text-gray-700">
        Crack-time figures are illustrative estimates at 10 billion guesses per second and assume random password generation.
      </p>
    </div>
  );
};

export default Dashboard;
