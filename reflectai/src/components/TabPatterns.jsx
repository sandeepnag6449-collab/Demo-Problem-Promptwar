import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Eye, AlertTriangle, TrendingUp, Compass, ShieldAlert } from 'lucide-react';
import { useReflect } from '../context/ReflectContext';
import { EvidenceDrawer } from './EvidenceDrawer';

const CONFIDENCE_STYLES = {
  High: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
  Moderate: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
  'Thin Evidence': 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
};

/**
 * Tab 2: Patterns & Blind Spots — Key Patterns, Turning Points, Blind Spots,
 * Recharts Energy vs Workload chart, accessible data table, and Evidence Drawer.
 */
export function TabPatterns() {
  const { analysis, insights, dispatch } = useReflect();
  const [drawerState, setDrawerState] = useState({ open: false, title: '', evidenceIds: [] });

  const thinMonths = useMemo(
    () => analysis.monthlyStats.filter((m) => m.thinEvidence),
    [analysis.monthlyStats]
  );

  const grouped = useMemo(
    () => ({
      pattern: insights.filter((i) => i.category === 'pattern'),
      turningPoint: insights.filter((i) => i.category === 'turningPoint'),
      blindSpot: insights.filter((i) => i.category === 'blindSpot'),
    }),
    [insights]
  );

  const openEvidence = (insight) => {
    setDrawerState({
      open: true,
      title: insight.title,
      evidenceIds: insight.evidenceIds || [],
    });
  };

  const renderSection = (title, items, Icon, accentClass, cardTheme, blockTint) => (
    <section className={`space-y-4 rounded-2xl border p-5 shadow-sm ${blockTint}`}>
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-800">
          <Icon className={`h-4 w-4 ${accentClass}`} />
        </div>
        <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((ins) => (
          <article
            key={ins.id}
            className={`flex flex-col justify-between rounded-2xl border border-t-4 p-5 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg ${
              ins.status === 'disagreed'
                ? 'border-slate-700 border-t-slate-500 bg-slate-800/60 text-slate-300 opacity-60'
                : `${cardTheme} text-slate-100`
            }`}
          >
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs font-semibold text-slate-200">
                  {ins.id}
                </span>
                <div className="flex items-center gap-1.5">
                  {ins.status === 'disagreed' && (
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-medium text-rose-300">
                      Disagreed
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      CONFIDENCE_STYLES[ins.confidence] || CONFIDENCE_STYLES.Moderate
                    }`}
                  >
                    {ins.confidence}
                  </span>
                </div>
              </div>
              <h3 className="text-base font-semibold text-white">{ins.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{ins.summary}</p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-xs font-medium text-slate-400">
                {ins.evidenceIds?.length || 0} cited item(s)
              </span>
              <button
                type="button"
                onClick={() => openEvidence(ins)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/30"
              >
                <Eye className="h-3.5 w-3.5" />
                View Evidence
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      {/* Thin Evidence Banner */}
      {thinMonths.length > 0 && (
        <div
          role="note"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-amber-50/80 to-orange-50/60 p-4 text-sm text-amber-950 shadow-sm dark:border-amber-800 dark:from-amber-950/50 dark:to-slate-900 dark:text-amber-200"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Thin Evidence Notice (&lt; 2 public entries)</p>
              <p className="mt-0.5 text-xs sm:text-sm">
                {thinMonths
                  .map((m) => `${m.month} (${m.count} ${m.count === 1 ? 'entry' : 'entries'})`)
                  .join(', ')}{' '}
                — ReflectMe never invents conclusions for low-coverage months.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_TAB', payload: 0 })}
            className="shrink-0 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-amber-950"
          >
            Add Missing Months
          </button>
        </div>
      )}

      {/* Monthly Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Monthly Energy vs. Workload Hours
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Computed from {analysis.publicEntries.length} public entries ({analysis.privateCount} private excluded). Gaps indicate missing data.
            </p>
          </div>
        </div>
        <div className="h-72 w-full" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={analysis.monthlyStats} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.55} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left" domain={[0, 10]} tick={{ fontSize: 12 }} label={{ value: 'Energy (1-10)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 70]} tick={{ fontSize: 12 }} label={{ value: 'Hours/wk', angle: 90, position: 'insideRight', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(148,163,184,0.3)',
                  backgroundColor: 'rgba(15,23,42,0.92)',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
              <Legend />
              <Bar yAxisId="right" dataKey="avgHours" name="Avg Hours/wk" fill="url(#hoursGrad)" radius={[6, 6, 0, 0]} />
              <Line yAxisId="left" type="monotone" dataKey="avgEnergy" name="Avg Energy (1-10)" stroke="#10b981" strokeWidth={3} connectNulls={false} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Accessible Data Table */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="sr-only">
              Monthly public entry counts, average energy (1 to 10), average workload hours, and evidence status
            </caption>
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th scope="col" className="py-2 pr-3 font-medium">Month</th>
                <th scope="col" className="py-2 pr-3 font-medium">Entries</th>
                <th scope="col" className="py-2 pr-3 font-medium">Avg Energy</th>
                <th scope="col" className="py-2 pr-3 font-medium">Avg Hours/wk</th>
                <th scope="col" className="py-2 font-medium">Coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {analysis.monthlyStats.map((m) => (
                <tr key={m.month}>
                  <td className="py-1.5 pr-3 font-medium text-slate-900 dark:text-slate-100">{m.month}</td>
                  <td className="py-1.5 pr-3">{m.count}</td>
                  <td className="py-1.5 pr-3">{m.avgEnergy !== null ? `${m.avgEnergy}/10` : '—'}</td>
                  <td className="py-1.5 pr-3">{m.avgHours !== null ? `${m.avgHours}h` : '—'}</td>
                  <td className="py-1.5">
                    {m.missingData ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                        Thin Evidence (No data)
                      </span>
                    ) : m.thinEvidence ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                        Thin Evidence (&lt;2)
                      </span>
                    ) : (
                      <span className="rounded bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                        Verified
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {renderSection(
        'Key Patterns',
        grouped.pattern,
        TrendingUp,
        'text-indigo-600 dark:text-indigo-400',
        'border-indigo-700/80 border-t-cyan-400 bg-gradient-to-br from-indigo-900 via-indigo-950 to-violet-950',
        'border-indigo-200/70 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/70 dark:border-indigo-900/50 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-900'
      )}
      {renderSection(
        'Turning Points',
        grouped.turningPoint,
        Compass,
        'text-teal-600 dark:text-teal-400',
        'border-teal-700/80 border-t-emerald-400 bg-gradient-to-br from-teal-900 via-emerald-950 to-slate-900',
        'border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/70 dark:border-emerald-900/50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-900'
      )}
      {renderSection(
        'Blind Spots',
        grouped.blindSpot,
        ShieldAlert,
        'text-rose-600 dark:text-rose-400',
        'border-rose-800/80 border-t-rose-400 bg-gradient-to-br from-rose-950 via-purple-950 to-slate-900',
        'border-rose-200/70 bg-gradient-to-br from-rose-50/80 via-white to-purple-50/70 dark:border-rose-900/50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-900'
      )}

      <EvidenceDrawer
        open={drawerState.open}
        onClose={() => setDrawerState({ open: false, title: '', evidenceIds: [] })}
        title={drawerState.title}
        evidenceIds={drawerState.evidenceIds}
        entries={analysis.publicEntries}
      />
    </div>
  );
}
