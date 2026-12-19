import React, { useState } from 'react';
import { ShieldCheck, Copy, Share2, Sparkles, Camera } from 'lucide-react';
import { useReflect } from '../context/ReflectContext';
import { buildLinkedInDraft, exportStoryMarkdown } from '../utils/plan';

/**
 * Tab 5: Share Story — privacy-filtered narrative cards, Markdown copy, and LinkedIn post drafter.
 */
export function TabShareStory() {
  const { analysis, storyCards, dispatch } = useReflect();
  const [linkedInDraft, setLinkedInDraft] = useState('');
  const [copied, setCopied] = useState('');

  const handleCopy = async (label, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      dispatch({
        type: 'SHOW_TOAST',
        payload: { message: 'Clipboard permission denied; copy from the text box below.', kind: 'warning' },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Privacy Gate Badge */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
      >
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-semibold">
              Privacy Check Passed — {analysis.privateCount} private items excluded
            </p>
            <p className="text-xs opacity-90">
              All private entries were stripped before generating these story cards.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              handleCopy('story', exportStoryMarkdown(storyCards, analysis.privateCount))
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:bg-slate-900 dark:text-emerald-300"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied === 'story' ? 'Copied Markdown!' : 'Copy as Markdown'}
          </button>
          <button
            type="button"
            onClick={() => setLinkedInDraft(buildLinkedInDraft(storyCards))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Share2 className="h-3.5 w-3.5" />
            Draft my LinkedIn post
          </button>
        </div>
      </div>

      {/* Story Cards */}
      <div className="grid gap-4 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 md:grid-cols-3">
        {storyCards.map((card) => (
          <article
            key={card.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-700/80 border-t-4 border-t-emerald-400 bg-gradient-to-br from-slate-800 via-slate-900 to-zinc-950 p-5 text-slate-100 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div>
              <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono font-semibold text-emerald-300">
                  {card.id}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" /> Share-Safe
                </span>
              </div>
              <h3 className="text-base font-semibold text-white">{card.title}</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {card.body}
              </p>
            </div>
            <p className="mt-4 border-t border-white/10 pt-2 text-xs text-slate-400">
              Grounded in {card.evidenceCount} public signal(s)
            </p>
          </article>
        ))}
      </div>

      {/* LinkedIn Draft */}
      {linkedInDraft && (
        <section className="rounded-xl border border-indigo-200 bg-white p-5 dark:border-indigo-900 dark:bg-slate-900">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold">LinkedIn Post Draft</h3>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('linkedin', linkedInDraft)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied === 'linkedin' ? 'Copied Draft!' : 'Copy Post'}
            </button>
          </div>
          <textarea
            rows={10}
            value={linkedInDraft}
            onChange={(e) => setLinkedInDraft(e.target.value)}
            aria-label="Editable LinkedIn post draft"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </section>
      )}
    </div>
  );
}
