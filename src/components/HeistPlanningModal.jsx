import React from 'react';
import {
  X,
  Radio,
  ShieldAlert,
  Car,
  Crosshair,
  MapPin,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import {
  DISTRICTS,
  HEIST_APPROACHES,
  HEIST_CONTRACTS,
  VEHICLE_CLASSES,
} from '../game/constants.js';
import { buildMissionPlan } from '../game/ai/tacticalEngine.js';

function StatBar({ label, value, barClass }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
        <span>{label}</span>
        <span className="text-slate-200">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

export default function HeistPlanningModal({
  isOpen,
  planSelection,
  onChangeSelection,
  onClose,
  onLaunchHeist,
}) {
  if (!isOpen) return null;

  const { contractId, approachId, vehicleId, districtId } = planSelection;
  const missionPlan = buildMissionPlan({
    contractId,
    approachId,
    vehicleId,
    districtId,
  });

  const handleContractPick = (contract) => {
    onChangeSelection({
      ...planSelection,
      contractId: contract.id,
      districtId: contract.targetDistrict,
    });
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#05040a]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="heist-planning-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#0b0917]/95 shadow-[0_0_50px_rgba(34,211,238,0.18)]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800/90 bg-gradient-to-r from-cyan-500/10 via-[#100d1c] to-rose-500/10 px-6 py-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-400">
              <Crosshair className="h-4 w-4" /> Step 1 · Heist Briefing & Rig Loadout
            </div>
            <h2 id="heist-planning-title" className="mt-0.5 text-xl font-bold text-white">
              Mireya&apos;s Tactical Ops Board — <span className="text-rose-400">Solara Bay</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-slate-300 transition hover:border-rose-400/60 hover:text-white"
            aria-label="Close Heist Planning Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable 3-Column Planning Body */}
        <div className="grid gap-5 overflow-y-auto p-6 lg:grid-cols-3">
          {/* Column 1: Heist Contract Selection */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-cyan-300">
              <span>1. Select Contract</span>
              <span className="text-slate-500">3–6 Min Run</span>
            </div>

            <div className="space-y-2.5">
              {HEIST_CONTRACTS.map((contract) => {
                const active = contract.id === missionPlan.contract.id;
                return (
                  <button
                    key={contract.id}
                    type="button"
                    onClick={() => handleContractPick(contract)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.16)]'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{contract.title}</span>
                      <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                        ${contract.basePayout.toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {contract.summary}
                    </p>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
                      <span>{contract.durationLabel}</span>
                      <span className="text-amber-300">{contract.difficulty}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Column 2: Mireya AI Fixer Approach & Live Comms */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-rose-400">
              <span className="flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5" /> 2. AI Fixer Approach
              </span>
              <span className="text-emerald-300">Loot x{missionPlan.approach.lootMultiplier}</span>
            </div>

            <div className="space-y-2">
              {HEIST_APPROACHES.map((approach) => {
                const active = approach.id === missionPlan.approach.id;
                return (
                  <button
                    key={approach.id}
                    type="button"
                    onClick={() =>
                      onChangeSelection({ ...planSelection, approachId: approach.id })
                    }
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-rose-400 bg-rose-500/15 shadow-[0_0_20px_rgba(244,63,94,0.16)]'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{approach.label}</span>
                      <span className="font-mono text-xs text-amber-300">
                        {'★'.repeat(approach.initialHeat)}
                        {'☆'.repeat(5 - approach.initialHeat)}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                      {approach.dispatchNote}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Mireya Live Quote Box */}
            <div className="rounded-xl border border-rose-500/30 bg-black/50 p-3.5">
              <div className="mb-1 font-mono text-[11px] uppercase tracking-wider text-rose-400">
                Mireya Encrypted Comms
              </div>
              <p className="font-mono text-xs leading-relaxed text-slate-100">
                {missionPlan.fixerBriefing.briefing}
              </p>
              <div className="mt-2 border-t border-slate-800 pt-2 font-mono text-[11px] text-cyan-300">
                AI Police Note: {missionPlan.contract.aiHook}
              </div>
            </div>
          </section>

          {/* Column 3: Starter Rig & Insertion Zone */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-amber-300">
              <span className="flex items-center gap-1.5">
                <Car className="h-3.5 w-3.5" /> 3. Getaway Rig & Drop Zone
              </span>
              <span className="text-slate-400">E = Swap Anytime</span>
            </div>

            <div className="space-y-2.5">
              {VEHICLE_CLASSES.map((car) => {
                const active = car.id === missionPlan.vehicle.id;
                return (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => onChangeSelection({ ...planSelection, vehicleId: car.id })}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/12 shadow-[0_0_20px_rgba(245,158,11,0.14)]'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{car.name}</span>
                      <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                        {car.colorLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <StatBar label="SPD" value={car.topSpeed} barClass="bg-cyan-400" />
                      <StatBar label="DRIFT" value={car.driftGrip} barClass="bg-rose-400" />
                      <StatBar label="ARMOR" value={car.durability} barClass="bg-amber-400" />
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-slate-400">{car.perk}</p>
                  </button>
                );
              })}
            </div>

            {/* Insertion District Pills */}
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" /> Insertion District
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {DISTRICTS.map((district) => {
                  const active = district.id === missionPlan.district.id;
                  return (
                    <button
                      key={district.id}
                      type="button"
                      onClick={() =>
                        onChangeSelection({ ...planSelection, districtId: district.id })
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-left font-mono text-[11px] transition ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <div className="font-semibold text-white">{district.name}</div>
                      <div className="text-[10px] text-slate-400">{district.hazardLevel}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Footer Dispatch Preview + Launch Bar */}
        <div className="flex flex-col gap-3 border-t border-slate-800 bg-[#080612] px-6 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="font-mono text-xs">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-amber-300">
                <span>PRE-LAUNCH AI DISPATCH RADAR</span>
                <span>·</span>
                <span className="text-emerald-300">
                  Projected Payout: ${missionPlan.projectedPayout.toLocaleString()}
                </span>
              </div>
              <p className="mt-0.5 text-amber-100/90">{missionPlan.initialDispatch.callout}</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={() => onLaunchHeist(missionPlan)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-rose-500 px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.45)] transition hover:brightness-110"
            >
              <Zap className="h-4 w-4" />
              <span>Launch Heist Run</span>
              <CheckCircle2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
