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
 * Top application header with AI engine status, optional Gemini key input, theme toggle, and tab nav.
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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                ReflectAI
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Year-in-Review Analyst
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                state.aiEngine === 'gemini'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              AI Engine: {state.aiEngine === 'gemini' ? 'Gemini' : 'Local Fallback'}
            </span>

            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-800">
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
                  className="rounded bg-indigo-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {busy ? 'Running...' : 'Run'}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
              aria-label={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <nav aria-label="Primary tabs" className="mt-3 flex gap-1 overflow-x-auto pb-1">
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
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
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
