import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  Key,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ToolPageHeader from '../components/ToolPageHeader';
import { useQuickTest } from '../contexts/QuickTestContext';
import { estimateCharsetEntropy, formatCrackTime } from '../utils/passwordMetrics';

const initialOptions = {
  length: 16,
  use_upper: true,
  use_lower: true,
  use_digits: true,
  use_special: true,
  memorable: false,
};

const PasswordGenerator = () => {
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState(initialOptions);
  const [result, setResult] = useState(null);
  const { setQuickTestPassword } = useQuickTest();
  const navigate = useNavigate();

  const estimatedEntropy = useMemo(() => {
    if (options.memorable) {
      const wordCount = Math.max(3, Math.floor(options.length / 6));
      return wordCount * Math.log2(2000)
        + (options.use_digits ? Math.log2(90) : 0)
        + (options.use_special ? Math.log2(5) : 0);
    }

    let charsetSize = 0;
    if (options.use_lower) charsetSize += 26;
    if (options.use_upper) charsetSize += 26;
    if (options.use_digits) charsetSize += 10;
    if (options.use_special) charsetSize += 32;
    if (!charsetSize) charsetSize = 62;
    return estimateCharsetEntropy(options.length, charsetSize);
  }, [options]);
  const entropy = result?.entropy ?? estimatedEntropy;
  const crackTime = formatCrackTime(entropy);
  const entropyPercent = Math.min(100, (entropy / 128) * 100);

  const handleGeneratePassword = async () => {
    setLoading(true);
    setCopyError('');
    try {
      const response = await axios.post('/generate', options);
      setPassword(response.data.password);
      setResult(response.data);
    } catch (error) {
      console.error('Error generating password:', error);
      setCopyError('Password generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPassword = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setCopyError('');
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Error copying generated password:', error);
      setCopyError('Could not copy to clipboard. Check browser permissions.');
    }
  };

  const handleReset = () => {
    setPassword('');
    setResult(null);
    setOptions(initialOptions);
    setCopied(false);
    setCopyError('');
  };

  const handleClearPassword = () => {
    setPassword('');
    setResult(null);
    setCopied(false);
    setCopyError('');
  };

  const updateOptions = (nextOptions) => {
    setOptions(nextOptions);
    setPassword('');
    setResult(null);
    setCopied(false);
  };

  const applyPreset = (preset) => {
    if (preset === 'pin') {
      updateOptions({ ...initialOptions, length: 6, use_upper: false, use_lower: false, use_digits: true, use_special: false });
    } else if (preset === 'memorable') {
      updateOptions({ ...initialOptions, memorable: true });
    } else if (preset === 'paranoid') {
      updateOptions({ ...initialOptions, length: 32 });
    } else {
      updateOptions({ ...initialOptions, length: 16 });
    }
  };

  const sendToAnalyzer = () => {
    if (!password) return;
    setQuickTestPassword(password);
    navigate('/strength-analyzer');
  };

  const presets = [
    { id: 'pin', label: 'PIN (6)' },
    { id: 'memorable', label: 'Memorable' },
    { id: 'strong', label: 'Strong (16)' },
    { id: 'paranoid', label: 'Paranoid (32)' },
  ];

  return (
    <motion.div
      data-tone="mint"
      className="tool-page mx-auto max-w-7xl space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <ToolPageHeader
        title="Password studio"
        icon={Key}
        description="Shape a unique password around the length and character set you need."
        kicker="CREDENTIAL DESIGN / 01"
        status="CSPRNG READY"
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <motion.section className="generator-stage flex min-h-[440px] flex-col justify-between overflow-hidden rounded-2xl border border-dark-border p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Output / secure string</p>
              <p className="mt-1 text-xs text-gray-500">Generated to your selected rules</p>
            </div>
            <Key size={20} className="tool-page-accent" />
          </div>

          <div className="my-8">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-gray-500">Your password</p>
            <div className="rounded-xl border border-dark-border/80 bg-dark-bg/70 p-4 sm:p-5">
              <div className="flex min-h-20 items-center">
                <p className={`min-w-0 flex-1 break-all font-mono text-lg leading-relaxed sm:text-2xl ${password ? 'text-gray-100' : 'text-gray-600'}`}>
                  {password || 'Configure your rules to preview strength'}
                </p>
                <div className="ml-3 flex shrink-0 flex-col gap-1.5">
                  <button type="button" onClick={handleCopyPassword} disabled={!password} aria-label={copied ? 'Password copied' : 'Copy generated password'} title="Copy password" className="rounded-md border border-dark-border p-2 text-gray-400 hover:border-neon-green/30 hover:text-neon-green disabled:opacity-35">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
                  <button type="button" onClick={handleGeneratePassword} disabled={loading} aria-label="Regenerate password" title="Regenerate" className="rounded-md border border-dark-border p-2 text-gray-400 hover:border-neon-green/30 hover:text-neon-green disabled:opacity-35"><RotateCcw size={14} className={loading ? 'animate-spin' : ''} /></button>
                  <button type="button" onClick={handleClearPassword} disabled={!password || loading} aria-label="Clear generated password" title="Clear password" className="rounded-md border border-dark-border p-2 text-gray-400 hover:border-rose-400/30 hover:text-rose-300 disabled:opacity-35"><Trash2 size={14} /></button>
                  <button type="button" onClick={sendToAnalyzer} disabled={!password} aria-label="Send password to strength analyzer" title="Send to analyzer" className="rounded-md border border-dark-border p-2 text-gray-400 hover:border-neon-green/30 hover:text-neon-green disabled:opacity-35"><Send size={14} /></button>
                </div>
              </div>
              <div className="mt-4 border-t border-dark-border/70 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <span className="font-mono text-gray-300">~{entropy.toFixed(0)} bits entropy</span>
                  <span className="text-gray-500">Est. offline crack <span className="font-mono text-gray-300">{crackTime}</span></span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-dark-hover" role="meter" aria-label="Estimated password entropy" aria-valuemin={0} aria-valuemax={128} aria-valuenow={Math.min(128, Math.round(entropy))} aria-valuetext={`${entropy.toFixed(0)} bits`}>
                  <div className="h-full rounded-full bg-neon-green transition-[width] duration-300" style={{ width: `${entropyPercent}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="font-mono text-[9px] uppercase tracking-wide text-gray-600">{password ? `${password.length} characters` : `${options.length} character target`}</p>
                  <p aria-live="polite" className="text-right text-[9px] text-rose-300">{copyError || (copied ? 'Copied to clipboard' : '')}</p>
                </div>
              </div>
            </div>
          </div>

          {result ? (
            <div className="grid grid-cols-2 gap-4 border-t border-dark-border pt-5">
              <div><p className="text-[10px] uppercase tracking-wide text-gray-600">Strength rating</p><p className="mt-1 text-lg font-semibold text-gray-100">{result.label}<span className="ml-2 font-mono text-xs font-normal text-gray-500">{result.score}/100</span></p></div>
              <div><p className="text-[10px] uppercase tracking-wide text-gray-600">Entropy</p><p className="mt-1 font-mono text-lg font-semibold text-gray-100">{result.entropy}<span className="ml-1 text-xs font-normal text-gray-500">bits</span></p></div>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-t border-dark-border pt-5 text-xs text-gray-500"><span className="tool-page-accent-surface flex h-7 w-7 items-center justify-center rounded-full"><Eye size={14} /></span>Entropy and crack-time estimates update with your build rules.</div>
          )}
        </motion.section>

        <motion.section className="rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-7">
          <div className="flex items-center justify-between border-b border-dark-border pb-5">
            <div><p className="tool-page-accent text-[10px] font-semibold uppercase tracking-[0.16em]">Configuration</p><h2 className="mt-1 text-lg font-semibold text-gray-100">Build rules</h2></div>
            <button type="button" onClick={handleReset} aria-label="Reset generator options" className="rounded-md border border-dark-border p-2 text-gray-500 hover:bg-dark-hover hover:text-gray-200"><RotateCcw size={15} /></button>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Quick presets</p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button key={preset.id} type="button" onClick={() => applyPreset(preset.id)} className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-[10px] font-medium text-gray-400 transition-colors hover:border-neon-green/35 hover:bg-neon-green/[0.06] hover:text-neon-green">{preset.label}</button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-end justify-between"><label htmlFor="password-length" className="text-sm font-medium text-gray-300">Password length</label><span className="tool-page-accent font-mono text-2xl">{options.length}</span></div>
            <input id="password-length" type="range" min="4" max="64" value={options.length} onChange={(e) => updateOptions({ ...options, length: parseInt(e.target.value, 10) })} className="w-full accent-neon-green" />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-gray-600"><span>04</span><span>64</span></div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">Character groups</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'use_lower', label: 'Lowercase', sample: 'abc' },
                { key: 'use_upper', label: 'Uppercase', sample: 'ABC' },
                { key: 'use_digits', label: 'Numbers', sample: '123' },
                { key: 'use_special', label: 'Symbols', sample: '!@#' },
              ].map((option) => (
                <label key={option.key} className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${options[option.key] ? 'border-dark-border bg-dark-hover' : 'border-dark-border/60 bg-dark-bg/40 opacity-60'}`}>
                  <span><span className="block text-xs font-medium text-gray-200">{option.label}</span><span className="mt-1 block font-mono text-[10px] text-gray-600">{option.sample}</span></span>
                  <input type="checkbox" checked={options[option.key]} onChange={(e) => updateOptions({ ...options, [option.key]: e.target.checked, memorable: false })} className="h-4 w-4 accent-neon-green" />
                </label>
              ))}
            </div>
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-dark-border px-3 py-3">
            <span><span className="block text-xs font-medium text-gray-200">Memorable words</span><span className="mt-1 block text-[10px] text-gray-600">Use a word-based format</span></span>
            <input type="checkbox" checked={options.memorable} onChange={(e) => updateOptions({ ...options, memorable: e.target.checked })} className="h-4 w-4 accent-neon-green" />
          </label>
          <div className="mt-6 border-t border-dark-border pt-5">
            <button type="button" onClick={handleGeneratePassword} disabled={loading} className="tool-page-primary w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold disabled:opacity-50">
              {loading ? 'Generating…' : 'Generate password'} <ArrowUpRight size={15} />
            </button>
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
};

export default PasswordGenerator;
