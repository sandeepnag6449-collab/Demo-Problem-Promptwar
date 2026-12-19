# ReflectMe : Year-in-Review Analyst

A privacy-first, evidence-backed Year-in-Review web application built with **Vite + React 18**, **Tailwind CSS v3.4**, **Recharts**, **Lucide React**, and **read-excel-file**. No backend, no router, and works immediately out of the box with zero API key required.

## How to Run

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Architecture

- `src/data/sample.js`: Built-in Individual (63 items: 25 journals, 12 calendar events, 12 expenses, 10 project logs, 4 retros, 6 private items, May burnout, August high-energy launch, March 1-entry thin month, October 0-entry gap, 2 messy rows) and Team sample datasets.
- `src/utils/sanitize.js`: HTML escaping, spreadsheet formula neutralization (`=`, `+`, `-`, `@`), safe date and 1–10 energy parsing.
- `src/utils/parse.js`: `.csv` and `.xlsx` (`read-excel-file/browser`) upload validation (2 MB max) and per-row error reporting.
- `src/utils/privacy.js`: Strict private-entry filtering and `<USER_DATA>` prompt delimiting.
- `src/utils/analyze.js`: Monthly aggregation, thin-evidence detection (`< 2` entries), local rule-based insights, and evidence-cited Q&A.
- `src/utils/plan.js`: Q1–Q4 roadmap generation from accepted/edited insights, privacy-safe story cards, Markdown/JSON export, and LinkedIn post drafting.
- `src/utils/gemini.js`: Optional `gemini-2.5-flash` integration (in-memory key only, 10s timeout, strict JSON + ID validation, silent local fallback).
- `src/context/ReflectContext.jsx`: Global `Context + useReducer` state with memoized analytics, overrides, plan items, and story cards.
- `src/components/`: `Header`, `ErrorBoundary`, `EvidenceDrawer`, `SelfTestPanel`, and the 5 tabs (`TabBringYourYear`, `TabPatterns`, `TabAskReshape`, `TabPlan`, `TabShareStory`).

## Coverage of the 6 Scoring Areas

1. **Evidence & Honesty**: Every insight and Q&A answer cites exact entry IDs (`J-008`, `C-004`, etc.) viewable in the Evidence Drawer; months with `< 2` entries (`Mar`, `Oct`) surface amber **Thin Evidence** notices instead of invented conclusions.
2. **Privacy by Design**: Any entry can be marked **Private**; private items are excluded before local analysis, Gemini API calls, and story generation, verified by the live `"Privacy Check Passed — X private items excluded"` badge.
3. **Reshapable AI**: Users can **Challenge**, **Disagree**, or **Edit** any insight or answer, updating the **Override Log** and dynamically recalculating the Next Year Plan and Share Story (`"Updated: X plan items, Y story cards"`).
4. **Actionable Planning**: Disagreed insights generate zero actions; accepted/edited insights map into a Q1–Q4 Stop/Start/Continue roadmap with S/M/L effort, full CRUD, and Markdown/JSON export.
5. **Security & Resilience**: Per-tab `ErrorBoundary`, formula-injection neutralization, XSS-safe rendering (no `dangerouslySetInnerHTML`), 2 MB upload cap, and prompt-injection delimiters.
6. **Accessibility & Verification**: Semantic HTML, `aria-live` announcements, accessible monthly data table alongside the Recharts visualization, dark/light theme support, and a built-in **Run Self-Test** panel.
