import React, { useState } from 'react';
import { Radio, ShieldAlert, Cpu, Car, MapPin } from 'lucide-react';
import { CONTROLS_GUIDE, DISTRICTS, HEIST_APPROACHES } from '../game/constants.js';
import { evaluateDispatchState, getFixerBriefing } from '../game/ai/tacticalEngine.js';

export default function TitleScreen() {
  const [selectedApproach, setSelectedApproach] = useState('stealth');
  const [selectedDistrict, setSelectedDistrict] = useState('neon_strip');

  const briefing = getFixerBriefing(selectedApproach);
  const dispatchPreview = evaluateDispatchState({
    districtId: selectedDistrict,
    speedKmh: 136,
    heatStars: briefing.initialHeat + 1,
    vehicleColor: 'Teal',
    vehicleName: 'Solara Neon Coupe',
    usingAlleys: selectedDistrict === 'backlot_alleys',
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-5 md:p-8">
      {/* Top Header Bar */}
      <header className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/25 bg-[#0b0917]/80 px-5 py-3 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-400" />
            <h1 className="text-lg font-bold tracking-wider text-white md:text-xl">
              VICEGRID AI: <span className="text-rose-400">HEATWAVE</span>
            </h1>
          </div>
          <p className="font-mono text-xs text-slate-400">
            Solara Bay 3D Preview · Phase 0 Scaffold · Zero-Paywall Deterministic Fallback Active
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-300">
          <Cpu className="h-3.5 w-3.5" />
          <span>Local Tactical Engine Ready</span>
        </div>
      </header>

      {/* Center Interactive Design Preview */}
      <main className="pointer-events-auto my-auto grid max-w-5xl gap-4 self-center md:grid-cols-2">
        {/* Fixer & Approach Card */}
        <section className="rounded-xl border border-rose-500/25 bg-[#0b0917]/85 p-5 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-rose-400">
              <Radio className="h-4 w-4" /> AI Fixer: Mireya
            </span>
            <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-xs text-rose-300">
              Loot x{briefing.lootMultiplier}
            </span>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            {HEIST_APPROACHES.map((approach) => (
              <button
                key={approach.id}
                type="button"
                onClick={() => setSelectedApproach(approach.id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                  selectedApproach === approach.id
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
                }`}
              >
                {approach.label}
              </button>
            ))}
          </div>

          <p className="rounded-lg border border-slate-800 bg-black/40 p-3 font-mono text-xs leading-relaxed text-slate-200">
            {briefing.briefing}
          </p>

          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-cyan-400">
              <MapPin className="h-3.5 w-3.5" /> Solara Bay Districts
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DISTRICTS.map((district) => (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => setSelectedDistrict(district.id)}
                  className={`rounded-lg border px-3 py-2 text-left transition ${
                    selectedDistrict === district.id
                      ? 'border-cyan-400/70 bg-cyan-500/15'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">{district.name}</div>
                  <div className="line-clamp-1 font-mono text-[11px] text-slate-400">
                    {district.tagline}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Adaptive Dispatch & Controls Card */}
        <section className="flex flex-col justify-between rounded-xl border border-cyan-500/25 bg-[#0b0917]/85 p-5 shadow-2xl backdrop-blur-md">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-400">
                <ShieldAlert className="h-4 w-4" /> Adaptive AI Dispatch Preview
              </span>
              <span className="font-mono text-xs text-amber-300">
                {'★'.repeat(dispatchPreview.heatStars)}
                {'☆'.repeat(5 - dispatchPreview.heatStars)}
              </span>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 font-mono text-xs leading-relaxed text-amber-100">
              <div className="mb-1 text-[11px] uppercase tracking-wider text-amber-400">
                Tactic: {dispatchPreview.tactic}
              </div>
              {dispatchPreview.callout}
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-300">
              <Car className="h-3.5 w-3.5 text-cyan-400" /> Planned Arcade Controls
            </div>
            <ul className="space-y-1.5">
              {CONTROLS_GUIDE.map((item) => (
                <li
                  key={item.keys}
                  className="flex items-center justify-between rounded border border-slate-800/80 bg-black/35 px-2.5 py-1.5 font-mono text-xs"
                >
                  <span className="text-cyan-300">{item.keys}</span>
                  <span className="text-slate-400">{item.action}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* Bottom Milestone Status */}
      <footer className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0b0917]/80 px-4 py-2 font-mono text-xs text-slate-400 backdrop-blur-md">
        <span>Next Up: Milestone 1 — Drivable Three.js Solara Bay + Arcade Drift Physics</span>
        <span className="text-cyan-400">Starfield Labs Ultimate AI Game Hackathon</span>
      </footer>
    </div>
  );
}
