import React from "react";
import {
  Cpu,
  Play,
  Crosshair,
  MapPin,
  Radio,
  Keyboard,
  ShieldCheck,
} from "lucide-react";
import { CONTROLS_GUIDE, DISTRICTS } from "../game/constants.js";
import { buildMissionPlan } from "../game/ai/tacticalEngine.js";

export default function TitleScreen({
  planSelection,
  onSelectDistrict,
  onOpenPlanner,
  onStartFreeRun,
}) {
  const previewPlan = buildMissionPlan(planSelection);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-5 md:p-8">
      {/* Top Header Strip */}
      <header className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/25 bg-[#090713]/75 px-5 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
          <div>
            <h1 className="text-lg font-extrabold tracking-widest text-white md:text-xl">
              VICEGRID AI: <span className="text-rose-400">HEATWAVE</span>
            </h1>
            <p className="font-mono text-[11px] text-slate-400">
              Solara Bay Adaptive Heist Sandbox · UI Step 1 (Title &amp;
              Planner)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-300">
            <Cpu className="h-3.5 w-3.5" />
            <span>Zero-Paywall AI Engine</span>
          </div>
          <div className="hidden items-center gap-1.5 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 font-mono text-xs text-cyan-300 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Original IP</span>
          </div>
        </div>
      </header>

      {/* Hero Overlay Grid — Left Call to Action, Right Live Dispatch Snapshot (Center keeps 3D Skyline open) */}
      <main className="my-auto grid items-end gap-6 lg:grid-cols-12">
        {/* Hero Title & Primary Actions */}
        <section className="pointer-events-auto rounded-2xl border border-rose-500/30 bg-[#090713]/80 p-6 shadow-[0_0_40px_rgba(244,63,94,0.12)] backdrop-blur-md lg:col-span-6">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-rose-500/35 bg-rose-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-rose-300">
            <Radio className="h-3.5 w-3.5" /> Starfield Labs Ultimate AI Game
            Hackathon
          </div>

          <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">
            Outdrive an <span className="text-cyan-400">AI Dispatch</span> That
            Reads Your Move.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Drop into neon-lit{" "}
            <strong className="text-white">Solara Bay</strong>. Plan a 4-minute
            getaway with AI Fixer{" "}
            <strong className="text-rose-300">Mireya</strong>, swap cars in
            backlot alleys, and break predictive police barricades—instantly in
            your browser.
          </p>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenPlanner}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-rose-500 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.4)] transition hover:brightness-110"
            >
              <Crosshair className="h-4 w-4" />
              <span>Plan Heist (Mireya Briefing)</span>
            </button>

            <button
              type="button"
              onClick={onStartFreeRun}
              className="flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/10 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Play className="h-4 w-4" />
              <span>Free Run Cruise</span>
            </button>
          </div>

          {/* Active Loadout Pill Summary */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3 font-mono text-[11px] text-slate-400">
            <span>Selected Loadout:</span>
            <span className="rounded bg-slate-900 px-2 py-0.5 text-cyan-300">
              {previewPlan.contract.title}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5 text-rose-300">
              {previewPlan.approach.label}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5 text-amber-300">
              {previewPlan.vehicle.name}
            </span>
          </div>
        </section>

        {/* Right Side: District Selector & Live Police Scanner Snippet */}
        <section className="pointer-events-auto flex flex-col gap-3 rounded-2xl border border-cyan-500/25 bg-[#090713]/80 p-5 backdrop-blur-md lg:col-span-5 lg:col-start-8">
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-cyan-300">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Solara Bay Drop Zones
            </span>
            <span className="text-slate-400">4 Districts</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {DISTRICTS.map((district) => {
              const active = district.id === previewPlan.district.id;
              return (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => onSelectDistrict(district.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? "border-cyan-400 bg-cyan-500/15 shadow-[0_0_15px_rgba(34,211,238,0.18)]"
                      : "border-slate-800 bg-slate-950/60 hover:border-slate-600"
                  }`}
                >
                  <div className="text-xs font-semibold text-white">
                    {district.name}
                  </div>
                  <div className="line-clamp-1 font-mono text-[10px] text-slate-400">
                    {district.hazardLevel}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 font-mono text-xs">
            <div className="mb-1 flex items-center justify-between text-[11px] text-amber-400">
              <span>LIVE POLICE SCANNER PREVIEW</span>
              <span>
                {"★".repeat(previewPlan.initialDispatch.heatStars)}
                {"☆".repeat(5 - previewPlan.initialDispatch.heatStars)}
              </span>
            </div>
            <p className="text-amber-100">
              {previewPlan.initialDispatch.callout}
            </p>
          </div>
        </section>
      </main>

      {/* Bottom Controls Strip */}
      <footer className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#090713]/80 px-4 py-2.5 font-mono text-[11px] text-slate-400 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Keyboard className="h-3.5 w-3.5" /> CONTROLS:
          </span>
          {CONTROLS_GUIDE.slice(0, 5).map((ctrl) => (
            <span key={ctrl.keys}>
              <strong className="text-white">{ctrl.keys}</strong> {ctrl.action}
            </span>
          ))}
        </div>
        <span className="text-rose-400">
          Next: Step 2 HUD · Milestone 1 Driving
        </span>
      </footer>
    </div>
  );
}
