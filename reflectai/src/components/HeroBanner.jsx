import React, { memo } from 'react';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { useReflect } from '../context/ReflectContext';

/**
 * Studio-grade hero banner featuring the 3D glassmorphic illustration and live privacy/coverage summary.
 */
export const HeroBanner = memo(function HeroBanner() {
  const { coverage, dispatch } = useReflect();

  return (
    <section
      aria-label="ReflectMe : Year-in-Review Analyst overview"
      className="relative mb-6 overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white shadow-xl"
    >
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative grid items-center gap-6 p-6 md:grid-cols-12 md:p-7">
        <div className="space-y-3 md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Privacy-First • Evidence-Cited Analytics
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Turn your year&apos;s raw notes into an{' '}
            <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-emerald-300 bg-clip-text text-transparent">
              evidence-backed roadmap
            </span>
          </h2>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300">
            Explore energy vs. workload patterns, interrogate conclusions, reshape your Q1–Q4 plan, and share a privacy-filtered story with zero data leaving your browser unless you opt in.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              {coverage.privateCount} private excluded
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 tabular-nums">
              {coverage.totalItems} items • {coverage.monthsCovered}/12 months
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_TAB', payload: 1 })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
            >
              Explore Patterns <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/60 shadow-2xl">
            <img
              src="/hero-3d.jpg"
              alt="3D isometric glassmorphic analytics prism and floating data cards"
              className="h-48 w-full object-cover object-center sm:h-52"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
});
