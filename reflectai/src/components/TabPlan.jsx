import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  CheckSquare,
  Square,
  Download,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { useReflect } from '../context/ReflectContext';
import { exportPlanJson, exportPlanMarkdown } from '../utils/plan';
import { sanitizeText } from '../utils/sanitize';

const ACTION_BADGE = {
  Stop: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
  Start: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
  Continue: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
};

/**
 * Triggers a client-side file download for exported text.
 * @param {string} filename
 * @param {string} content
 * @param {string} mimeType
 */
function downloadText(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Tab 4: Next Year Plan — Q1-Q4 roadmap built from accepted/edited insights.
 */
export function TabPlan() {
  const { dispatch, planItems } = useReflect();
  const [newTitle, setNewTitle] = useState('');
  const [newQuarter, setNewQuarter] = useState('Q1');
  const [newAction, setNewAction] = useState('Start');
  const [newEffort, setNewEffort] = useState('M');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [copied, setCopied] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const clean = sanitizeText(newTitle);
    if (!clean) return;
    dispatch({
      type: 'ADD_PLAN_ITEM',
      payload: {
        id: `PLN-USR-${Date.now()}`,
        quarter: newQuarter,
        actionType: newAction,
        title: clean,
        effort: newEffort,
        done: false,
        motivatingInsightId: 'USER',
        motivatingInsightTitle: 'Custom user goal',
      },
    });
    setNewTitle('');
  };

  const handleCopy = async (label, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      dispatch({
        type: 'SHOW_TOAST',
        payload: { message: 'Clipboard unavailable; use Download instead.', kind: 'warning' },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-semibold">Next Year Q1–Q4 Roadmap ({planItems.length} items)</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generated from accepted &amp; edited insights. Disagreed insights create zero actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCopy('md', exportPlanMarkdown(planItems))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied === 'md' ? 'Copied MD!' : 'Copy Markdown'}
          </button>
          <button
            type="button"
            onClick={() => downloadText('reflectme-plan.md', exportPlanMarkdown(planItems), 'text/markdown')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-indigo-600"
          >
            <Download className="h-3.5 w-3.5" /> Export MD
          </button>
          <button
            type="button"
            onClick={() => downloadText('reflectme-plan.json', exportPlanJson(planItems), 'application/json')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-600 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
        </div>
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleAdd}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <select
          aria-label="Quarter"
          value={newQuarter}
          onChange={(e) => setNewQuarter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="Q1">Q1</option>
          <option value="Q2">Q2</option>
          <option value="Q3">Q3</option>
          <option value="Q4">Q4</option>
        </select>
        <select
          aria-label="Action type"
          value={newAction}
          onChange={(e) => setNewAction(e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="Stop">Stop</option>
          <option value="Start">Start</option>
          <option value="Continue">Continue</option>
        </select>
        <select
          aria-label="Effort size"
          value={newEffort}
          onChange={(e) => setNewEffort(e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="S">Effort: S</option>
          <option value="M">Effort: M</option>
          <option value="L">Effort: L</option>
        </select>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a custom Q1-Q4 action item..."
          aria-label="New plan item title"
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </form>

      {/* Q1-Q4 Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {['Q1', 'Q2', 'Q3', 'Q4'].map((quarter) => {
          const items = planItems.filter((p) => p.quarter === quarter);
          return (
            <section
              key={quarter}
              className="rounded-2xl border border-fuchsia-200/80 bg-gradient-to-br from-fuchsia-50/75 via-white to-pink-50/60 p-5 shadow-sm dark:border-fuchsia-900/50 dark:from-slate-900 dark:via-fuchsia-950/20 dark:to-slate-900"
            >
              <h3 className="mb-3.5 flex items-center justify-between text-sm font-bold text-slate-900 dark:text-white">
                <span className="inline-flex items-center gap-2">
                  <span className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-pink-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                    {quarter}
                  </span>
                  Roadmap
                </span>
                <span className="rounded-full bg-fuchsia-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-300">
                  {items.length}
                </span>
              </h3>
              <div className="space-y-2.5">
                {items.length === 0 ? (
                  <p className="text-xs text-slate-500">No actions scheduled for {quarter}.</p>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border border-t-4 p-3.5 text-slate-100 shadow-md transition-all hover:shadow-lg ${
                        item.done
                          ? 'border-emerald-700/70 border-t-emerald-400 bg-emerald-950/80 opacity-80'
                          : 'border-fuchsia-800/70 border-t-pink-400 bg-gradient-to-br from-fuchsia-950 via-purple-950 to-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({
                              type: 'EDIT_PLAN_ITEM',
                              payload: { id: item.id, updates: { done: !item.done } },
                            })
                          }
                          aria-label={item.done ? `Mark ${item.title} incomplete` : `Mark ${item.title} complete`}
                          className="mt-0.5 text-fuchsia-300 hover:text-white"
                        >
                          {item.done ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs">
                            <span className={`rounded px-1.5 py-0.5 font-medium ${ACTION_BADGE[item.actionType] || ACTION_BADGE.Start}`}>
                              {item.actionType}
                            </span>
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                              {item.effort}
                            </span>
                            <span className="text-[11px] text-fuchsia-200/75">
                              From: {item.motivatingInsightId}
                            </span>
                          </div>

                          {editingId === item.id ? (
                            <div className="mt-1 flex gap-1.5">
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                aria-label="Edit plan item title"
                                className="flex-1 rounded border border-fuchsia-300 bg-white px-2 py-1 text-xs text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  dispatch({
                                    type: 'EDIT_PLAN_ITEM',
                                    payload: { id: item.id, updates: { title: sanitizeText(editTitle) } },
                                  });
                                  setEditingId(null);
                                }}
                                aria-label="Save edit"
                                className="rounded bg-fuchsia-600 p-1 text-white hover:bg-fuchsia-500"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                aria-label="Cancel edit"
                                className="rounded border border-white/25 bg-white/10 p-1 text-white hover:bg-white/20"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <p
                              className={`text-sm font-medium ${
                                item.done ? 'line-through text-emerald-200/70' : 'text-white'
                              }`}
                            >
                              {item.title}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditTitle(item.title);
                            }}
                            aria-label={`Edit ${item.title}`}
                            className="rounded p-1 text-fuchsia-200 hover:bg-white/15 hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => dispatch({ type: 'DELETE_PLAN_ITEM', payload: item.id })}
                            aria-label={`Delete ${item.title}`}
                            className="rounded p-1 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
