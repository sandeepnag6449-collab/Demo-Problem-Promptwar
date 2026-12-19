import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Upload,
  BarChart3,
  MessageSquare,
  Map as MapIcon,
  Share2,
  KeyRound,
  Cpu,
} from 'lucide-react';
import { useReflect } from '../context/ReflectContext';

const TABS = [
  { label: '1. Bring Your Year', icon: Upload },
  { label: '2. Patterns & Blind Spots', icon: BarChart3 },
  { label: '3. Ask & Reshape', icon: MessageSquare },
  { label: '4. Next Year Plan', icon: MapIcon },
  { label: '5. Share Story', icon: Share2 },
];

/**
 * Top application toolbar with a crisp White + Amber palette, custom ReflectMe logo, and segmented tab bar.
 */
export function Header({ onRunGemini }) {
  const { state, dispatch } = useReflect();
  const [busy, setBusy] = useState(false);

  const handleAnalyzeClick = async () => {
    if (!onRunGemini) return;
    setBusy(true);
    try {
      await onRunGemini();
    } finally {
      setBusy(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-amber-200/80 bg-gradient-to-r from-white via-amber-50/70 to-white text-slate-900 shadow-sm backdrop-blur-xl dark:border-amber-900/50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-900 dark:text-white">
      <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500" />
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl shadow-md shadow-amber-500/20 ring-2 ring-amber-400/30"
              aria-hidden="true"
            >
              <svg viewBox="0 0 40 40" fill="none" className="h-10 w-10 rounded-xl">
                <defs>
                  <linearGradient id="rm-hdr-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ea580c" />
                  </linearGradient>
                  <linearGradient id="rm-hdr-spark" x1="20" y1="10" x2="20" y2="30" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#fef3c7" />
                  </linearGradient>
                </defs>
                <rect width="40" height="40" rx="11" fill="url(#rm-hdr-bg)" />
                <path d="M14.5 11.5C10.5 14 9 17.5 9 20C9 22.5 10.5 26 14.5 28.5" stroke="white" strokeOpacity="0.92" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M25.5 11.5C29.5 14 31 17.5 31 20C31 22.5 29.5 26 25.5 28.5" stroke="#fef3c7" strokeOpacity="0.95" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="20" y1="8.5" x2="20" y2="31.5" stroke="white" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="2 2" />
                <path d="M20 12.5L22 18L27.5 20L22 22L20 27.5L18 22L12.5 20L18 18L20 12.5Z" fill="url(#rm-hdr-spark)" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                ReflectMe{' '}
                <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent dark:from-amber-400 dark:to-orange-400">
                  -AI
                </span>
              </h1>
              <p className="text-xs font-medium text-amber-800/80 dark:text-amber-300/80">
                Year-in-Review Analyst
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-sm ${
                state.aiEngine === 'gemini'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-amber-200 bg-white text-amber-900 dark:border-amber-800/60 dark:bg-slate-900 dark:text-amber-200'
              }`}
            >
              <Cpu className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              AI Engine: {state.aiEngine === 'gemini' ? 'Gemini' : 'Local Fallback'}
            </span>

            <div className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1.5 shadow-sm dark:border-amber-800/60 dark:bg-slate-900">
              <KeyRound className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <input
                type="password"
                value={state.apiKey}
                onChange={(e) => dispatch({ type: 'SET_API_KEY', payload: e.target.value })}
                placeholder="Optional Gemini API key"
                aria-label="Optional Gemini API key (memory only)"
                className="w-40 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              {state.apiKey && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAnalyzeClick}
                  className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-50"
                >
                  {busy ? 'Running...' : 'Run'}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
              aria-label={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-full border border-amber-200 bg-white p-2 text-amber-700 shadow-sm transition hover:bg-amber-50 dark:border-amber-800/60 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/50"
            >
              {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <nav
          aria-label="Primary tabs"
          className="mt-3 flex gap-1 overflow-x-auto rounded-xl border border-amber-200/70 bg-amber-50/90 p-1 dark:border-amber-900/40 dark:bg-slate-950/60"
        >
          {TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const active = state.activeTab === idx;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => dispatch({ type: 'SET_TAB', payload: idx })}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25'
                    : 'text-slate-700 hover:bg-amber-100/80 hover:text-amber-900 dark:text-slate-300 dark:hover:bg-amber-950/50 dark:hover:text-amber-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
