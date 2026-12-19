import React, { memo } from 'react';
import { X, Calendar, Activity, Clock, FileText } from 'lucide-react';

/**
 * Drawer displaying exact cited evidence items (IDs, dates, text) for an insight or answer.
 */
export const EvidenceDrawer = memo(function EvidenceDrawer({ open, onClose, title, evidenceIds = [], entries = [] }) {
  if (!open) return null;

  const entryMap = new Map(entries.map((e) => [e.id, e]));
  const matched = evidenceIds.map((id) => entryMap.get(id)).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Evidence for ${title}`}
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Verified Public Evidence ({matched.length})
            </p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close evidence drawer"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {matched.length === 0 ? (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              No public evidence items are linked to this card (thin or missing data).
            </div>
          ) : (
            matched.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                    {item.id}
                  </span>
                  <span className="rounded bg-slate-200 px-2 py-0.5 capitalize text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    {item.type}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.date || 'No date'}
                  </span>
                </div>
                <h4 className="font-medium text-slate-900 dark:text-slate-100">{item.title}</h4>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.text}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                  {item.energy !== undefined && (
                    <span className="inline-flex items-center gap-1">
                      <Activity className="h-3.5 w-3.5" /> Energy: {String(item.energy)}
                    </span>
                  )}
                  {item.hours !== undefined && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Hours: {item.hours}h/wk
                    </span>
                  )}
                  {item.amount !== undefined && (
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> Amount: ${item.amount}
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
});
