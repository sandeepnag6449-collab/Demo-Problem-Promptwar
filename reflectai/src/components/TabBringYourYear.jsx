import React, { useMemo, useState } from 'react';
import readXlsxFile from 'read-excel-file/browser';
import {
  Database,
  Lock,
  Unlock,
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  User,
  Users,
} from 'lucide-react';
import { useReflect } from '../context/ReflectContext';
import {
  parseCsvText,
  parsePastedText,
  parseSpreadsheetRows,
  validateUploadFile,
} from '../utils/parse';

const TYPE_BADGE = {
  journal: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
  calendar: 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300',
  expense: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  project: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
  retro: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300',
};

/**
 * Tab 1: Bring Your Year — sample data loader, paste/file import, live counters, and Mark Private toggles.
 */
export function TabBringYourYear() {
  const { state, dispatch, coverage } = useReflect();
  const [pasteText, setPasteText] = useState('');
  const [pasteType, setPasteType] = useState('journal');
  const [filterMode, setFilterMode] = useState('all');
  const [importReport, setImportReport] = useState(null);

  const filteredEntries = useMemo(() => {
    if (filterMode === 'private') return state.entries.filter((e) => e.private);
    if (filterMode === 'public') return state.entries.filter((e) => !e.private);
    if (filterMode === 'messy') {
      return state.entries.filter((e) => !e.date || (e.energy !== undefined && typeof e.energy !== 'number'));
    }
    return state.entries;
  }, [state.entries, filterMode]);

  const handleLoadSample = (mode) => {
    dispatch({ type: 'LOAD_SAMPLE', payload: mode });
    setImportReport({
      added: mode === 'team' ? 18 : 63,
      errors: [],
      source: `Sample Year (${mode})`,
    });
  };

  const handlePasteImport = () => {
    const { entries, rowErrors } = parsePastedText(
      pasteText,
      pasteType,
      state.entries.length + 1
    );
    if (entries.length > 0) {
      dispatch({ type: 'APPEND_ENTRIES', payload: entries });
      setPasteText('');
    }
    setImportReport({
      added: entries.length,
      errors: rowErrors,
      source: 'Pasted text',
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateUploadFile(file);
    if (!check.ok) {
      setImportReport({ added: 0, errors: [check.error], source: file.name });
      return;
    }

    try {
      let result;
      if (check.ext === '.csv') {
        const text = await file.text();
        result = parseCsvText(text, pasteType, state.entries.length + 1);
      } else {
        const rows = await readXlsxFile(file);
        result = parseSpreadsheetRows(rows, pasteType, state.entries.length + 1);
      }
      if (result.entries.length > 0) {
        dispatch({ type: 'APPEND_ENTRIES', payload: result.entries });
      }
      setImportReport({
        added: result.entries.length,
        errors: result.rowErrors,
        source: file.name,
      });
    } catch (err) {
      setImportReport({
        added: 0,
        errors: [`Could not parse file: ${err?.message || 'Unknown error'}`],
        source: file.name,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Counters */}
      <section aria-label="Dataset summary counters" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Items</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{coverage.totalItems}</p>
        </div>
        <div className="rounded-xl border border-indigo-200/70 bg-gradient-to-br from-white to-indigo-50/40 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-indigo-900/50 dark:from-slate-900 dark:to-indigo-950/30">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Private Items</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
            <Lock className="h-5 w-5" />
            {coverage.privateCount}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-br from-white to-emerald-50/40 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-emerald-900/50 dark:from-slate-900 dark:to-emerald-950/30">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Months Covered</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {coverage.monthsCovered} / 12
          </p>
        </div>
        <div className="rounded-xl border border-amber-200/70 bg-gradient-to-br from-white to-amber-50/40 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-amber-900/50 dark:from-slate-900 dark:to-amber-950/30">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Thin Months (&lt;2)</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {coverage.thinMonthsCount}
          </p>
        </div>
      </section>

      {/* Sample Loader + Import */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold">Load Sample Year</h2>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleLoadSample('individual')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  state.sampleMode === 'individual'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <User className="h-3.5 w-3.5" /> Individual
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('team')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  state.sampleMode === 'team'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Users className="h-3.5 w-3.5" /> Team
              </button>
            </div>
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Auto-loaded with journal notes, calendar events, expenses, project logs, and retros — including May burnout, August launch high, March thin data (1 entry), October gap (0 entries), and 2 messy rows.
          </p>
          <button
            type="button"
            onClick={() => handleLoadSample(state.sampleMode)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Database className="h-4 w-4" />
            Reload Sample Year ({state.sampleMode})
          </button>

          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Upload .csv or .xlsx (2 MB max)
            </label>
            <div className="mt-2 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                <FileSpreadsheet className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Choose File
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Columns: date, title, text, energy, hours, private
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold">Paste Notes or CSV</h2>
            </div>
            <select
              aria-label="Default entry category for pasted data"
              value={pasteType}
              onChange={(e) => setPasteType(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="journal">Journal</option>
              <option value="calendar">Calendar</option>
              <option value="expense">Expense</option>
              <option value="project">Project Log</option>
              <option value="retro">Retro</option>
            </select>
          </div>
          <textarea
            rows={4}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={'Paste CSV rows or lines like:\n2025-10-12 | October catch-up | Shipped cleanup sprint | 7 | 40'}
            aria-label="Paste year entries or CSV"
            className="mt-3 w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={handlePasteImport}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
          >
            <Upload className="h-4 w-4" />
            Import Pasted Rows
          </button>
        </section>
      </div>

      {/* Per-row Import Report */}
      {importReport && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-sm ${
            importReport.errors.length > 0
              ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {importReport.errors.length > 0 ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>
              {importReport.source}: {importReport.added} row(s) loaded.
            </span>
          </div>
          {importReport.errors.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {importReport.errors.slice(0, 8).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Entry List with Mark Private toggle */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Year Entries ({filteredEntries.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toggle &quot;Mark Private&quot; on any entry to exclude it from AI calls, insights, and shared stories.
            </p>
          </div>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {['all', 'public', 'private', 'messy'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  filterMode === mode
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-l-4 border p-3.5 transition-all hover:shadow-sm ${
                entry.private
                  ? 'border-indigo-200 border-l-indigo-500 bg-gradient-to-r from-indigo-50/80 to-white dark:border-indigo-800/70 dark:border-l-indigo-400 dark:from-indigo-950/40 dark:to-slate-900'
                  : 'border-slate-200/80 border-l-slate-300 bg-slate-50/60 hover:bg-white dark:border-slate-800 dark:border-l-slate-700 dark:bg-slate-800/40 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-slate-900/5 px-1.5 py-0.5 font-mono font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {entry.id}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 font-medium capitalize ${TYPE_BADGE[entry.type] || TYPE_BADGE.journal}`}>
                    {entry.type}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {entry.date || 'Blank date'}
                  </span>
                  {entry.energy !== undefined && (
                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                      Energy: {String(entry.energy)}
                    </span>
                  )}
                  {entry.hours !== undefined && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {entry.hours}h/wk
                    </span>
                  )}
                  {entry.private && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 font-medium text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300">
                      <Lock className="h-3 w-3" /> Private
                    </span>
                  )}
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry.title}
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-400">{entry.text}</p>
              </div>

              <button
                type="button"
                onClick={() => dispatch({ type: 'TOGGLE_PRIVATE', payload: entry.id })}
                aria-pressed={entry.private}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  entry.private
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:brightness-110'
                    : 'border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {entry.private ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                {entry.private ? 'Private' : 'Mark Private'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
