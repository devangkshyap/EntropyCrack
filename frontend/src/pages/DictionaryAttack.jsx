import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Terminal, ArrowUpRight, Timer, CheckCircle2, XCircle, Copy, Trash2 } from 'lucide-react';
import axios from 'axios';
import ToolPageHeader from '../components/ToolPageHeader';

const DictionaryAttack = () => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState('hybrid');
  const [traceMessage, setTraceMessage] = useState('');
  const [error, setError] = useState('');

  const attackModes = [
    { id: 'dictionary', label: 'Dictionary Only', description: 'A bounded pass over the local wordlist.' },
    { id: 'mutations', label: 'Rule-based Mutations', description: 'Common case, leetspeak, and suffix variants.' },
    { id: 'hybrid', label: 'Hybrid Brute-Force', description: 'Dictionary, mutation, and capped brute-force passes.' },
  ];
  const selectedMode = attackModes.find((item) => item.id === mode);

  const handleCrack = async () => {
    if (!password) return;
    setLoading(true);
    setError('');
    setTraceMessage('');
    try {
      const response = await axios.post('/crack', { password, mode });
      setResult(response.data);
    } catch (error) {
      console.error('Error running password simulation:', error);
      setError('Simulation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPassword('');
    setResult(null);
    setTraceMessage('');
    setError('');
  };

  const handleClearTrace = () => {
    setResult(null);
    setTraceMessage('');
  };

  const handleCopyTrace = async () => {
    if (!result) return;
    const lines = [
      `SIMULATION TRACE / ${attackModes.find((item) => item.id === result.mode)?.label || 'Selected mode'}`,
      ...result.results.map((item) => {
        const outcome = item.available === false ? 'UNAVAILABLE' : item.success ? 'MATCHED' : item.stopped ? 'PARTIAL' : 'RESISTED';
        return `${item.attack}: ${outcome} · ${item.attempts.toLocaleString()} attempts · ${(item.time_taken * 1000).toFixed(2)} ms`;
      }),
      `Estimated crack time: ${result.time_to_crack_estimate}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setTraceMessage('Trace copied');
    } catch (error) {
      console.error('Error copying simulation trace:', error);
      setTraceMessage('Clipboard unavailable');
    }
  };

  return (
    <motion.div
      data-tone="rose"
      className="tool-page mx-auto max-w-7xl space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <ToolPageHeader title="Attack lab" icon={Zap} description="See how common guessing strategies behave against a test password." kicker="CONTROLLED SIMULATION / 03" status="EDUCATIONAL SIM" />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section className="rounded-2xl border border-dark-border bg-dark-card p-6">
          <div className="flex items-center gap-3"><div className="tool-page-icon flex h-10 w-10 items-center justify-center rounded-lg"><Terminal size={19} /></div><div><p className="text-[10px] uppercase tracking-[0.16em] text-gray-500">Simulation target</p><h2 className="mt-1 text-base font-semibold text-gray-100">Set a test password</h2></div></div>
          <fieldset className="mt-5">
            <legend className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Attack mode</legend>
            <div className="flex flex-wrap gap-2">
              {attackModes.map((item) => (
                <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)} className={`rounded-full border px-3 py-1.5 text-[10px] transition-colors ${mode === item.id ? 'border-rose-400/35 bg-rose-400/[0.08] text-rose-200' : 'border-dark-border bg-dark-bg/60 text-gray-500 hover:text-gray-300'}`}>{item.label}</button>
              ))}
            </div>
          </fieldset>
          <label htmlFor="attack-password" className="mb-2 mt-6 block text-xs font-medium text-gray-400">Test password</label>
          <input id="attack-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Use a sample, not a real credential" className="w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-3 text-gray-100" />
          <div className="mt-4 rounded-lg border border-dark-border bg-dark-bg/70 p-3 text-[11px] leading-5 text-gray-500">{selectedMode.description} This educational demo is bounded; it is not a real cracking tool.</div>
          <div className="mt-5 flex gap-2">
            <button onClick={handleCrack} disabled={loading || !password} className="attack-primary inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold disabled:opacity-50">{loading ? 'Running simulation…' : 'Run simulation'} <ArrowUpRight size={15} /></button>
            <button onClick={handleClear} className="rounded-lg border border-dark-border px-4 py-3 text-sm text-gray-400 hover:bg-dark-hover">Clear</button>
          </div>
          {error && <p role="alert" className="mt-3 text-xs text-rose-300">{error}</p>}
        </section>
        <section className="attack-console overflow-hidden rounded-2xl border border-dark-border">
          <div className="flex items-center justify-between border-b border-dark-border bg-dark-card/90 px-5 py-3">
            <div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${result ? result.results.some((item) => item.success) ? 'bg-rose-400' : 'bg-neon-green' : loading ? 'animate-pulse bg-amber-300' : 'bg-gray-600'}`} /><Terminal size={15} className="text-gray-400" /><span className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-300">Simulation trace</span></div>
            <div className="flex items-center gap-2">
              <span className="mr-1 hidden font-mono text-[9px] text-gray-600 sm:inline">{loading ? 'RUNNING' : result ? 'COMPLETE' : 'IDLE'}</span>
              <button type="button" onClick={handleCopyTrace} disabled={!result} aria-label="Copy log" title="Copy log" className="inline-flex items-center gap-1.5 rounded-md border border-dark-border px-2 py-1.5 text-[9px] text-gray-500 hover:text-gray-200 disabled:opacity-30"><Copy size={12} /><span className="hidden sm:inline">Copy Log</span></button>
              <button type="button" onClick={handleClearTrace} disabled={!result} aria-label="Clear trace" title="Clear trace" className="inline-flex items-center gap-1.5 rounded-md border border-dark-border px-2 py-1.5 text-[9px] text-gray-500 hover:text-gray-200 disabled:opacity-30"><Trash2 size={12} /><span className="hidden sm:inline">Clear Trace</span></button>
            </div>
          </div>
          {result ? (
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-dark-border pb-5">
                <div><p className="text-[10px] uppercase tracking-wide text-gray-500">Estimated crack time</p><p className="mt-2 text-2xl font-semibold text-gray-100 sm:text-3xl">{result.time_to_crack_estimate}</p></div>
                <div className="flex items-center gap-2 text-xs text-gray-500"><Timer size={15} className="tool-page-accent" /> Illustrative estimate</div>
              </div>
              {traceMessage && <p role="status" className="mt-3 font-mono text-[9px] text-gray-500">{traceMessage}</p>}
              {result.wordlist_warning && <p role="alert" className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-100">{result.wordlist_warning}</p>}
              <div className="mt-5 space-y-3">
                {result.results.map((attackResult, idx) => (
                  <div key={idx} className="rounded-lg border border-dark-border bg-dark-card/70 p-4">
                    <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium capitalize text-gray-200">{attackResult.attack}</p><span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${attackResult.available === false ? 'text-amber-300' : attackResult.success ? 'text-rose-300' : attackResult.stopped ? 'text-amber-300' : 'text-neon-green'}`}>{attackResult.available === false ? <Timer size={13} /> : attackResult.success ? <XCircle size={13} /> : attackResult.stopped ? <Timer size={13} /> : <CheckCircle2 size={13} />}{attackResult.available === false ? 'UNAVAILABLE' : attackResult.success ? 'MATCHED' : attackResult.stopped ? 'PARTIAL' : 'RESISTED'}</span></div>
                    <div className="mt-4 grid grid-cols-3 gap-3 border-t border-dark-border pt-3">
                      <div><p className="text-[9px] uppercase text-gray-600">Attempts</p><p className="mt-1 font-mono text-xs text-gray-300">{attackResult.attempts.toLocaleString()}</p></div>
                      <div><p className="text-[9px] uppercase text-gray-600">Runtime</p><p className="mt-1 font-mono text-xs text-gray-300">{(attackResult.time_taken * 1000).toFixed(2)} ms</p></div>
                      <div><p className="text-[9px] uppercase text-gray-600">Limit</p><p className="mt-1 font-mono text-xs text-gray-300">{attackResult.limit || '—'}</p></div>
                    </div>
                    {attackResult.stopped && <p className="mt-3 text-[10px] text-gray-500">{attackResult.stopped}</p>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex min-h-64 flex-col justify-between p-6 font-mono">
              <div className="space-y-2 text-xs text-gray-600"><p><span className="mr-2 text-neon-green">&gt;</span> awaiting test input</p><p><span className="mr-2 text-amber-300">&gt;</span> selected mode: {attackModes.find((item) => item.id === mode)?.label}</p><p><span className="mr-2 text-gray-700">&gt;</span> simulation passes: idle</p></div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-gray-700">Run the simulation to populate this trace</p>
            </div>
          )}
        </section>
      </div>

      {result && (
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
          <section className="rounded-2xl border border-dark-border bg-dark-card p-5">
            <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Hash formats</p>
            <div className="mt-4 space-y-3">
              {[['SHA-256', result.hashes.sha256], ['Bcrypt', result.hashes.bcrypt]].map(([label, value]) => <div key={label}><p className="mb-1 text-[10px] text-gray-600">{label}</p><p className="break-all rounded-md border border-dark-border bg-dark-bg px-3 py-2 font-mono text-[10px] text-gray-400">{value}</p></div>)}
            </div>
          </section>
          <section className="rounded-2xl border border-dark-border bg-dark-card p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">Defensive takeaways</p>
            <ul className="mt-4 space-y-3">{result.recommendations.map((rec, idx) => <li key={idx} className="flex gap-3 text-xs leading-5 text-gray-400"><CheckCircle2 size={14} className="tool-page-accent mt-0.5 shrink-0" />{rec}</li>)}</ul>
            <p className="mt-4 border-t border-dark-border pt-3 text-[10px] leading-5 text-gray-600">{result.disclaimer}</p>
          </section>
        </div>
      )}
    </motion.div>
  );
};

export default DictionaryAttack;
