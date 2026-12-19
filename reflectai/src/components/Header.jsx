import React, { useState } from 'react';
import {
  Sparkles,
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
 * Top application header with gradient accent bar, AI engine status, optional Gemini key input, theme toggle, and pill tab nav.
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
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="h-0.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                ReflectMe -AI
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Year-in-Review Analyst
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                state.aiEngine === 'gemini'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              AI Engine: {state.aiEngine === 'gemini' ? 'Gemini' : 'Local Fallback'}
            </span>

            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
              <KeyRound className="h-3.5 w-3.5 text-slate-400" />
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
                  className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-0.5 text-xs font-medium text-white shadow-sm hover:brightness-110 disabled:opacity-50"
                >
                  {busy ? 'Running...' : 'Run'}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
              aria-label={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <nav
          aria-label="Primary tabs"
          className="mt-3 flex gap-1 overflow-x-auto rounded-xl bg-slate-100/90 p-1 dark:bg-slate-900/90"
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
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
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
