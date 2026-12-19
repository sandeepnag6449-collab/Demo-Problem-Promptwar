import React, { Suspense, lazy, useCallback } from 'react';
import { ReflectProvider, useReflect } from './context/ReflectContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { askGeminiQuestion, fetchGeminiInsights } from './utils/gemini';

const TabBringYourYear = lazy(() =>
  import('./components/TabBringYourYear').then((m) => ({ default: m.TabBringYourYear }))
);
const TabPatterns = lazy(() =>
  import('./components/TabPatterns').then((m) => ({ default: m.TabPatterns }))
);
const TabAskReshape = lazy(() =>
  import('./components/TabAskReshape').then((m) => ({ default: m.TabAskReshape }))
);
const TabPlan = lazy(() =>
  import('./components/TabPlan').then((m) => ({ default: m.TabPlan }))
);
const TabShareStory = lazy(() =>
  import('./components/TabShareStory').then((m) => ({ default: m.TabShareStory }))
);
const SelfTestPanel = lazy(() =>
  import('./components/SelfTestPanel').then((m) => ({ default: m.SelfTestPanel }))
);

function TabFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
    >
      Loading view...
    </div>
  );
}

function AppShell() {
  const { state, dispatch } = useReflect();

  const handleRunGemini = useCallback(async () => {
    if (!state.apiKey.trim()) return;
    const result = await fetchGeminiInsights(state.apiKey, state.entries);
    if (result) {
      dispatch({ type: 'SET_GEMINI_RESULT', payload: result });
      dispatch({
        type: 'SHOW_TOAST',
        payload: {
          message: `Gemini analyzed ${result.length} evidence-verified insights (private entries excluded).`,
          kind: 'success',
        },
      });
    } else {
      dispatch({ type: 'SET_GEMINI_RESULT', payload: null });
      dispatch({
        type: 'SHOW_TOAST',
        payload: {
          message: 'Gemini unavailable or timed out — using Local Fallback engine.',
          kind: 'warning',
        },
      });
    }
  }, [state.apiKey, state.entries, dispatch]);

  const handleAskGemini = useCallback(
    async (question) => {
      if (!state.apiKey.trim()) return null;
      const reply = await askGeminiQuestion(state.apiKey, question, state.entries);
      if (!reply) {
        dispatch({ type: 'SET_AI_ENGINE', payload: 'local' });
        dispatch({
          type: 'SHOW_TOAST',
          payload: {
            message: 'Gemini Q&A timed out or returned invalid JSON — used Local Fallback.',
            kind: 'warning',
          },
        });
        return null;
      }
      dispatch({ type: 'SET_AI_ENGINE', payload: 'gemini' });
      return reply;
    },
    [state.apiKey, state.entries, dispatch]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header onRunGemini={handleRunGemini} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <HeroBanner />

        {state.toast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
          >
            <span>{state.toast.message}</span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'CLEAR_TOAST' })}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <Suspense fallback={<TabFallback />}>
          {state.activeTab === 0 && (
            <ErrorBoundary tabName="Bring Your Year">
              <TabBringYourYear />
            </ErrorBoundary>
          )}
          {state.activeTab === 1 && (
            <ErrorBoundary tabName="Patterns & Blind Spots">
              <TabPatterns />
            </ErrorBoundary>
          )}
          {state.activeTab === 2 && (
            <ErrorBoundary tabName="Ask & Reshape">
              <TabAskReshape onAskGemini={handleAskGemini} />
            </ErrorBoundary>
          )}
          {state.activeTab === 3 && (
            <ErrorBoundary tabName="Next Year Plan">
              <TabPlan />
            </ErrorBoundary>
          )}
          {state.activeTab === 4 && (
            <ErrorBoundary tabName="Share Story">
              <TabShareStory />
            </ErrorBoundary>
          )}
          <SelfTestPanel />
        </Suspense>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ReflectProvider>
      <AppShell />
    </ReflectProvider>
  );
}
