import React, { useState } from 'react';
import {
  Send,
  MessageSquare,
  ShieldQuestion,
  ThumbsDown,
  Pencil,
  Check,
  X,
  History,
  Sparkles,
} from 'lucide-react';
import { useReflect } from '../context/ReflectContext';
import { answerQuestionLocal } from '../utils/analyze';
import { sanitizeText } from '../utils/sanitize';

const QUICK_CHIPS = [
  'Which months drained me most, and why?',
  'Where did my time not match my goals?',
  'What am I underestimating?',
];

/**
 * Tab 3: Ask & Reshape — evidence-cited Q&A with quick chips, plus Challenge/Disagree/Edit
 * on both answers and insights, a live Override Log, and an impact banner.
 */
export function TabAskReshape({ onAskGemini }) {
  const { state, dispatch, analysis, insights, overrideInsight } = useReflect();
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [challengeTarget, setChallengeTarget] = useState(null);
  const [challengeNote, setChallengeNote] = useState('');
  const [editingQaId, setEditingQaId] = useState(null);
  const [editQaText, setEditQaText] = useState('');

  const handleAsk = async (qText) => {
    const cleanQ = sanitizeText(qText || question);
    if (!cleanQ) return;
    setQuestion('');
    setAsking(true);

    const userMsg = {
      id: `QA-U-${Date.now()}`,
      role: 'user',
      text: cleanQ,
    };

    try {
      let reply = null;
      if (state.apiKey && onAskGemini) {
        reply = await onAskGemini(cleanQ);
      }
      if (!reply) {
        reply = answerQuestionLocal(cleanQ, analysis.publicEntries, analysis.monthlyStats);
      }

      const assistantMsg = {
        id: `QA-A-${Date.now() + 1}`,
        role: 'assistant',
        text: reply.answer,
        evidenceIds: reply.evidenceIds || [],
        confidence: reply.confidence || 'Moderate',
        status: 'accepted',
      };
      dispatch({ type: 'ADD_QA_MESSAGES', payload: [userMsg, assistantMsg] });
    } finally {
      setAsking(false);
    }
  };

  const startEditInsight = (ins) => {
    setEditingId(ins.id);
    setEditTitle(ins.title);
    setEditSummary(ins.summary);
    setChallengeTarget(null);
  };

  const saveEditInsight = (insId) => {
    overrideInsight(insId, 'edited', {
      title: sanitizeText(editTitle),
      summary: sanitizeText(editSummary),
      note: 'User edited insight conclusion',
    });
    setEditingId(null);
  };

  const submitChallenge = (ins) => {
    const note = sanitizeText(challengeNote);
    if (!note) return;
    overrideInsight(ins.id, 'edited', {
      summary: `${ins.summary} [Challenged: ${note}]`,
      note: `Challenged: ${note}`,
    });
    setChallengeTarget(null);
    setChallengeNote('');
  };

  const handleDisagreeInsight = (ins) => {
    overrideInsight(ins.id, 'disagreed', {
      note: `Disagreed with "${ins.title}" — removed from plan & story`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Update Banner */}
      {state.updateBanner && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            {state.updateBanner.message}
          </span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_TAB', payload: 3 })}
            className="text-xs font-semibold underline"
          >
            View Plan
          </button>
        </div>
      )}

      {/* Q&A Section */}
      <section className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-cyan-50/70 p-5 shadow-sm dark:border-sky-900/50 dark:from-slate-900 dark:via-sky-950/30 dark:to-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold tracking-tight">Ask Your Year</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Answers cite public evidence IDs only and explicitly admit thin-evidence months.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleAsk(chip)}
              disabled={asking}
              className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
            >
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about your year..."
            aria-label="Ask a question about your year"
            className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {asking ? 'Thinking...' : 'Ask'}
          </button>
        </form>

        {/* Chat Messages */}
        <div aria-live="polite" className="mt-4 space-y-3">
          {state.qaMessages.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              Click one of the quick chips above or ask your own question to get started.
            </p>
          ) : (
            state.qaMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-3.5 text-sm ${
                  msg.role === 'user'
                    ? 'ml-8 border-indigo-200 bg-indigo-50/70 dark:border-indigo-900 dark:bg-indigo-950/30'
                    : 'mr-4 border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60'
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold uppercase">
                    {msg.role === 'user' ? 'You' : 'ReflectMe'}
                  </span>
                  {msg.confidence && (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                      {msg.confidence}
                    </span>
                  )}
                </div>
                {editingQaId === msg.id ? (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={editQaText}
                      onChange={(e) => setEditQaText(e.target.value)}
                      aria-label="Edit Q&A answer text"
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (editQaText.trim()) {
                          dispatch({
                            type: 'OVERRIDE_QA_MESSAGE',
                            payload: {
                              messageId: msg.id,
                              status: 'edited',
                              text: sanitizeText(editQaText),
                              note: 'Edited Q&A answer',
                            },
                          });
                        }
                        setEditingQaId(null);
                      }}
                      className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingQaId(null)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <p className={msg.status === 'disagreed' ? 'line-through opacity-60' : ''}>{msg.text}</p>
                )}
                {msg.evidenceIds && msg.evidenceIds.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.evidenceIds.map((id) => (
                      <span
                        key={id}
                        className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-xs font-medium text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                )}
                {msg.role === 'assistant' && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'OVERRIDE_QA_MESSAGE',
                          payload: {
                            messageId: msg.id,
                            status: 'edited',
                            text: `${msg.text} [Challenged by user]`,
                            note: 'Challenged Q&A answer',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                    >
                      <ShieldQuestion className="h-3 w-3" /> Challenge
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'OVERRIDE_QA_MESSAGE',
                          payload: {
                            messageId: msg.id,
                            status: 'disagreed',
                            note: 'Disagreed with Q&A answer',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-rose-300 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                    >
                      <ThumbsDown className="h-3 w-3" /> Disagree
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQaId(msg.id);
                        setEditQaText(msg.text);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Reshape Insights + Override Log */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-3 rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-cyan-50/60 p-5 shadow-sm dark:border-sky-900/50 dark:from-slate-900 dark:via-sky-950/20 dark:to-slate-900 lg:col-span-2">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Reshape Insights (Affects Plan &amp; Story)
          </h2>
          {insights.map((ins) => (
            <article
              key={ins.id}
              className={`rounded-2xl border border-t-4 p-4 text-slate-100 shadow-md transition-all hover:shadow-lg ${
                ins.status === 'disagreed'
                  ? 'border-rose-700/70 border-t-rose-400 bg-slate-900/70 opacity-70'
                  : 'border-sky-700/80 border-t-sky-400 bg-gradient-to-br from-sky-900 via-blue-950 to-slate-900'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono font-semibold text-sky-200">{ins.id}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                    ins.status === 'disagreed'
                      ? 'bg-rose-500/25 text-rose-200'
                      : ins.status === 'edited'
                      ? 'bg-amber-500/25 text-amber-200'
                      : 'bg-emerald-500/25 text-emerald-200'
                  }`}
                >
                  {ins.status}
                </span>
              </div>

              {editingId === ins.id ? (
                <div className="mt-2 space-y-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    aria-label="Edit insight title"
                    className="w-full rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                  />
                  <textarea
                    rows={2}
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
                    aria-label="Edit insight summary"
                    className="w-full rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => saveEditInsight(ins.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-400"
                    >
                      <Check className="h-3.5 w-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-3 py-1 text-xs text-white hover:bg-white/20"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="mt-1 font-semibold text-white">{ins.title}</h3>
                  <p className="mt-1 text-sm text-sky-100/90">{ins.summary}</p>
                </>
              )}

              {challengeTarget === ins.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={challengeNote}
                    onChange={(e) => setChallengeNote(e.target.value)}
                    placeholder="Why do you challenge this conclusion?"
                    aria-label="Challenge reason"
                    className="flex-1 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => submitChallenge(ins)}
                    className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-400"
                  >
                    Apply
                  </button>
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setChallengeTarget(challengeTarget === ins.id ? null : ins.id);
                    setEditingId(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
                >
                  <ShieldQuestion className="h-3.5 w-3.5" /> Challenge
                </button>
                <button
                  type="button"
                  onClick={() => handleDisagreeInsight(ins)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-200 hover:bg-rose-500/30"
                >
                  <ThumbsDown className="h-3.5 w-3.5" /> Disagree
                </button>
                <button
                  type="button"
                  onClick={() => startEditInsight(ins)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Override Log */}
        <aside className="rounded-2xl border border-cyan-700/70 bg-gradient-to-br from-cyan-950 via-slate-900 to-sky-950 p-5 text-slate-100 shadow-md">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-cyan-300" />
            <h2 className="text-sm font-bold text-white">Override Log ({state.overrideLog.length})</h2>
          </div>
          <p className="mt-1 text-xs text-cyan-200/75">
            Every challenge, edit, or disagreement is recorded here.
          </p>
          <div className="mt-3 space-y-2">
            {state.overrideLog.length === 0 ? (
              <p className="text-xs text-slate-400">No overrides recorded yet.</p>
            ) : (
              state.overrideLog.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-cyan-300">
                    <span>{log.insightId}</span>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="mt-1 font-medium capitalize text-white">
                    {log.action}: {log.note}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
