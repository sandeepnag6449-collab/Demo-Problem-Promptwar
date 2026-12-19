import React, { useState } from 'react';
import { FlaskConical, CheckCircle2, XCircle } from 'lucide-react';
import { getSampleYear } from '../data/sample';
import { parseCsvText } from '../utils/parse';
import { analyzeYearLocal } from '../utils/analyze';
import { filterPrivateEntries } from '../utils/privacy';
import { buildPlanFromInsights } from '../utils/plan';

/**
 * Built-in Self-Test panel verifying CSV parsing, thin-evidence detection,
 * privacy exclusion, and challenge override behavior.
 */
export function SelfTestPanel() {
  const [results, setResults] = useState(null);

  const runSelfTest = () => {
    const checks = [];

    // 1. CSV parsing + formula neutralization
    const csv = 'date,title,text,energy,hours\n2025-10-05,=SUM(A1),Safe note,7,40\n,Blank date row,Still parsed,high,35';
    const parsed = parseCsvText(csv, 'journal', 1);
    const csvPass =
      parsed.entries.length === 2 &&
      parsed.entries[0].title.startsWith("'=SUM") &&
      parsed.rowErrors.length >= 1;
    checks.push({
      name: 'CSV parsing & formula neutralization',
      pass: csvPass,
      detail: `Parsed ${parsed.entries.length} rows, ${parsed.rowErrors.length} warning(s)`,
    });

    // 2. Thin-evidence detection on Sample Year (March=1, October=0)
    const sample = getSampleYear('individual');
    const local = analyzeYearLocal(sample);
    const mar = local.monthlyStats[2];
    const oct = local.monthlyStats[9];
    const thinPass = mar.thinEvidence && mar.count === 1 && oct.thinEvidence && oct.count === 0;
    checks.push({
      name: 'Thin-evidence detection (Mar=1, Oct=0)',
      pass: thinPass,
      detail: `Mar=${mar.count} (thin=${mar.thinEvidence}), Oct=${oct.count} (thin=${oct.thinEvidence})`,
    });

    // 3. Privacy exclusion (6 private items excluded)
    const priv = filterPrivateEntries(sample);
    const privPass = priv.privateCount === 6 && priv.publicEntries.every((e) => !e.private);
    checks.push({
      name: 'Privacy exclusion (6 private items stripped)',
      pass: privPass,
      detail: `${priv.privateCount} private, ${priv.publicEntries.length} public`,
    });

    // 4. Challenge / Disagree override removes plan actions
    const disagreedInsights = local.insights.map((ins, i) =>
      i === 0 ? { ...ins, status: 'disagreed' } : ins
    );
    const planFull = buildPlanFromInsights(local.insights);
    const planAfterDisagree = buildPlanFromInsights(disagreedInsights);
    const overridePass = planAfterDisagree.length === planFull.length - 1;
    checks.push({
      name: 'Challenge/Disagree override updates plan',
      pass: overridePass,
      detail: `Plan reduced from ${planFull.length} to ${planAfterDisagree.length} items`,
    });

    setResults(checks);
  };

  return (
    <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-semibold">Verification &amp; Self-Test</h2>
        </div>
        <button
          type="button"
          onClick={runSelfTest}
          className="rounded-lg border border-indigo-600 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
        >
          Run Self-Test
        </button>
      </div>

      {results && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {results.map((r) => (
            <li
              key={r.name}
              className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                r.pass
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {r.pass ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <div>
                <p className="font-semibold">
                  {r.pass ? 'PASS' : 'FAIL'}: {r.name}
                </p>
                <p className="opacity-85">{r.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
