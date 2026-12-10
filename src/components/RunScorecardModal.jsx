import React from 'react';
import { Trophy, RotateCcw, Crosshair, ArrowLeft, Flame, Zap, ShieldAlert } from 'lucide-react';

function formatRunTime(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function RunScorecardModal({
  scorecard,
  missionPlan,
  runKind,
  onReplay,
  onPlanNext,
  onExitToTitle,
}) {
  if (!scorecard || !missionPlan) return null;

  const rankColors = {
    S: 'border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.45)]',
    A: 'border-emerald-400 bg-emerald-500/20 text-emerald-300',
    B: 'border-amber-400 bg-amber-500/20 text-amber-300',
    C: 'border-rose-400 bg-rose-500/20 text-rose-300',
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#05040a]/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scorecard-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#0b0917]/95 shadow-[0_0_60px_rgba(34,211,238,0.2)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-emerald-500/15 via-[#100d1c] to-cyan-500/15 px-6 py-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-400">
              <Trophy className="h-4 w-4" />
              {runKind === 'heist' ? 'Heist Extraction Complete' : 'Free Run Telemetry Summary'}
            </div>
            <h2 id="scorecard-title" className="mt-1 text-2xl font-extrabold text-white">
              {runKind === 'heist' ? missionPlan.contract.title : 'Solara Bay Cruise'}
            </h2>
            <p className="font-mono text-xs text-slate-400">
              {missionPlan.vehicle.name} · {missionPlan.approach.label}
            </p>
          </div>

          <div
            className={`flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 font-mono ${
              rankColors[scorecard.rank] || rankColors.B
            }`}
          >
            <span className="text-[10px] uppercase tracking-wider opacity-80">Rank</span>
            <span className="text-3xl font-black leading-none">{scorecard.rank}</span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 p-6 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-black/40 p-3.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Total Cash</div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-300">
              ${scorecard.totalCash.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-black/40 p-3.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Run Time</div>
            <div className="mt-1 font-mono text-lg font-bold text-white">
              {formatRunTime(scorecard.elapsedSeconds)}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-black/40 p-3.5">
            <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-slate-400">
              <Flame className="h-3 w-3 text-cyan-400" /> Drift Bonus
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-cyan-300">
              +${scorecard.driftBonus.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-black/40 p-3.5">
            <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-slate-400">
              <Zap className="h-3 w-3 text-amber-400" /> Props Hit
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-300">
              {scorecard.propsSmashed}
            </div>
          </div>
        </div>

        {/* Mireya Debrief & Heat Survived */}
        <div className="mx-6 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 font-mono text-xs">
          <div className="flex items-center gap-2 text-rose-100">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              Mireya: &quot;Clean wheelwork in Solara Bay — cash wired to your offshore grid.&quot;
            </span>
          </div>
          <span className="text-amber-300">
            Peak Heat: {'★'.repeat(scorecard.peakHeatStars)}
            {'☆'.repeat(5 - scorecard.peakHeatStars)}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#080612] px-6 py-4">
          <button
            type="button"
            onClick={onExitToTitle}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-xs text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Title Screen
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPlanNext}
              className="flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2.5 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Crosshair className="h-3.5 w-3.5" /> Plan Next Heist
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-rose-500 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] transition hover:brightness-110"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Run Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
