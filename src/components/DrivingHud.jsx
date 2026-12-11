import React from "react";
import {
  ShieldAlert,
  Radio,
  Zap,
  Pause,
  RotateCcw,
  ArrowLeft,
  Compass,
  Flame,
  Target,
  Trophy,
  RefreshCw,
  Siren,
} from "lucide-react";
import {
  CITY_BLOCKS,
  SWAP_SPOTS,
  WORLD_BOUNDS,
} from "../game/world/cityLayout.js";

const MAP_SIZE = 148;
const WORLD_SPAN = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;

function worldToMap(value) {
  return ((value - WORLD_BOUNDS.minX) / WORLD_SPAN) * MAP_SIZE;
}

function formatRunTime(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function DrivingHud({
  missionPlan,
  runKind,
  telemetry,
  isPaused,
  onTogglePause,
  onOpenPlanner,
  onFinishRun,
  onExitToTitle,
}) {
  if (!telemetry || !missionPlan) return null;

  const {
    x,
    z,
    yaw,
    speedKmh,
    nitro,
    isDrifting,
    isNitroActive,
    activeDriftPoints,
    totalDriftScore,
    activeVehicle,
    district,
    dispatch,
    missionState,
    activeWaypoint,
    waypointDistance,
    nearbySwapSpot,
    policeUnits = [],
    roadblock,
    bustedProgress = 0,
    confusionTimer = 0,
    elapsedSeconds,
  } = telemetry;

  const playerMapX = worldToMap(x);
  const playerMapY = worldToMap(z);
  const playerAngleDeg = -(yaw * 180) / Math.PI;

  const wpMapX = activeWaypoint ? worldToMap(activeWaypoint.x) : null;
  const wpMapY = activeWaypoint ? worldToMap(activeWaypoint.z) : null;
  const displayVehicle = activeVehicle || missionPlan.vehicle;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Top Row: Left Mission/Heat/Cash + Center Objective Banner + Right Minimap */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {/* Top-Left: Heat Meter & Live Cash/Drift Telemetry */}
        <div className="pointer-events-auto flex flex-col gap-2 rounded-2xl border border-cyan-500/30 bg-[#080612]/80 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-rose-300">
              {runKind === "heist" ? missionPlan.contract.title : "Free Run"}
            </span>
            <span
              className="font-mono text-sm tracking-widest text-amber-300"
              aria-label={`Heat level ${dispatch.heatStars} of 5`}
            >
              {"★".repeat(dispatch.heatStars)}
              {"☆".repeat(5 - dispatch.heatStars)}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {formatRunTime(elapsedSeconds)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
            <div>
              <span className="text-slate-400">CASH </span>
              <span className="font-bold text-emerald-300">
                ${(missionState?.cashEarned || 0).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-slate-400">DRIFT </span>
              <span className="font-bold text-cyan-300">
                {totalDriftScore.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-slate-400">UNITS </span>
              <span className="font-bold text-rose-300">
                {policeUnits.length}
              </span>
            </div>
          </div>

          {confusionTimer > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
              <RefreshCw className="h-3 w-3 animate-spin" />
              <span>POLICE RADAR SCRAMBLED ({confusionTimer.toFixed(1)}s)</span>
            </div>
          )}
        </div>

        {/* Top-Center: Active Waypoint & Objective Tracker */}
        {activeWaypoint ? (
          <div
            className={`pointer-events-auto hidden items-center gap-3 rounded-2xl border px-4 py-2.5 backdrop-blur-md lg:flex ${
              activeWaypoint.kind === "safehouse"
                ? "border-emerald-400/50 bg-emerald-500/15"
                : "border-cyan-400/40 bg-[#080612]/80"
            }`}
          >
            <Target
              className={`h-4 w-4 ${
                activeWaypoint.kind === "safehouse"
                  ? "text-emerald-300"
                  : "text-cyan-300"
              }`}
            />
            <div className="font-mono text-xs">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                {activeWaypoint.kind === "safehouse"
                  ? "FINAL PHASE · EXTRACT"
                  : `OBJECTIVE ${(missionState?.completedObjectives || 0) + 1}/${
                      missionState?.objectives?.length || 3
                    }`}
              </div>
              <div className="font-bold text-white">
                {activeWaypoint.label}{" "}
                <span className="text-amber-300">({waypointDistance}m)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="pointer-events-auto hidden items-center gap-2 rounded-2xl border border-cyan-500/25 bg-[#080612]/75 px-4 py-2 font-mono text-xs text-cyan-200 backdrop-blur-md lg:flex">
            <Target className="h-4 w-4 text-cyan-400" />
            <span>{missionState?.lastEventMessage || "Free Run Cruise"}</span>
          </div>
        )}

        {/* Top-Right: Solara Bay Live Minimap */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="rounded-2xl border border-cyan-500/30 bg-[#080612]/85 p-2.5 shadow-xl backdrop-blur-md">
            <div className="mb-1.5 flex items-center justify-between gap-3 font-mono text-[10px]">
              <span className="flex items-center gap-1 font-semibold uppercase tracking-wider text-cyan-300">
                <Compass className="h-3 w-3" /> {district.name}
              </span>
              <span className="text-slate-400">SOLARA BAY</span>
            </div>

            <svg
              width={MAP_SIZE}
              height={MAP_SIZE}
              viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
              className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b0d18]"
              aria-label="Solara Bay Minimap"
            >
              {/* 4 District Quadrant Tints */}
              <rect
                x={0}
                y={0}
                width={MAP_SIZE / 2}
                height={MAP_SIZE / 2}
                fill="#22d3ee"
                opacity="0.08"
              />
              <rect
                x={0}
                y={MAP_SIZE / 2}
                width={MAP_SIZE / 2}
                height={MAP_SIZE / 2}
                fill="#f59e0b"
                opacity="0.08"
              />
              <rect
                x={MAP_SIZE / 2}
                y={0}
                width={MAP_SIZE / 2}
                height={MAP_SIZE / 2}
                fill="#f43f5e"
                opacity="0.08"
              />
              <rect
                x={MAP_SIZE / 2}
                y={MAP_SIZE / 2}
                width={MAP_SIZE / 2}
                height={MAP_SIZE / 2}
                fill="#a855f7"
                opacity="0.08"
              />

              {/* Main Cross-City Boulevards */}
              <line
                x1={MAP_SIZE / 2}
                y1={0}
                x2={MAP_SIZE / 2}
                y2={MAP_SIZE}
                stroke="#22d3ee"
                strokeWidth="1.5"
                opacity="0.45"
              />
              <line
                x1={0}
                y1={MAP_SIZE / 2}
                x2={MAP_SIZE}
                y2={MAP_SIZE / 2}
                stroke="#f43f5e"
                strokeWidth="1.5"
                opacity="0.45"
              />

              {/* City Building Footprints */}
              {CITY_BLOCKS.map((b, idx) => {
                const bw = Math.max(2, (b.w / WORLD_SPAN) * MAP_SIZE);
                const bd = Math.max(2, (b.d / WORLD_SPAN) * MAP_SIZE);
                const bx = worldToMap(b.x) - bw / 2;
                const bz = worldToMap(b.z) - bd / 2;
                return (
                  <rect
                    key={idx}
                    x={bx}
                    y={bz}
                    width={bw}
                    height={bd}
                    fill="#334155"
                    opacity="0.72"
                    rx="0.8"
                  />
                );
              })}

              {/* Stashed Swap Vehicle Spots */}
              {SWAP_SPOTS.map((spot) => (
                <rect
                  key={spot.id}
                  x={worldToMap(spot.x) - 2}
                  y={worldToMap(spot.z) - 2}
                  width={4}
                  height={4}
                  fill="#a855f7"
                  stroke="#f8fafc"
                  strokeWidth="0.5"
                  rx="0.8"
                />
              ))}

              {/* Active Predictive Roadblock */}
              {roadblock && (
                <rect
                  x={worldToMap(roadblock.x) - 3.5}
                  y={worldToMap(roadblock.z) - 1.5}
                  width={7}
                  height={3}
                  fill="#f43f5e"
                  stroke="#fbbf24"
                  strokeWidth="0.7"
                />
              )}

              {/* Active Police Cruisers */}
              {policeUnits.map((unit) => (
                <circle
                  key={unit.id}
                  cx={worldToMap(unit.x)}
                  cy={worldToMap(unit.z)}
                  r="3"
                  fill="#ff2e63"
                  stroke="#38bdf8"
                  strokeWidth="1.1"
                />
              ))}

              {/* Active Objective or Extraction Marker */}
              {wpMapX !== null && wpMapY !== null && (
                <g transform={`translate(${wpMapX}, ${wpMapY})`}>
                  <line
                    x1={playerMapX - wpMapX}
                    y1={playerMapY - wpMapY}
                    x2={0}
                    y2={0}
                    stroke={
                      activeWaypoint.kind === "safehouse"
                        ? "#10b981"
                        : "#f59e0b"
                    }
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.7"
                  />
                  <circle
                    r="6"
                    fill={
                      activeWaypoint.kind === "safehouse"
                        ? "#10b981"
                        : "#f59e0b"
                    }
                    opacity="0.3"
                  />
                  <circle
                    r="3.2"
                    fill={
                      activeWaypoint.kind === "safehouse"
                        ? "#10b981"
                        : "#fbbf24"
                    }
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                </g>
              )}

              {/* Player Heading Arrow */}
              <g
                transform={`translate(${playerMapX}, ${playerMapY}) rotate(${playerAngleDeg})`}
              >
                <polygon
                  points="0,-6 4.5,5 0,2.5 -4.5,5"
                  fill="#22d3ee"
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Center Alerts: Busted Warning / Swap Vehicle Prompt / Active Drift */}
      <div className="pointer-events-none flex flex-col items-center gap-2 self-center">
        {bustedProgress > 0 && (
          <div className="w-72 rounded-xl border border-rose-500/70 bg-rose-950/90 px-4 py-2 text-center shadow-[0_0_28px_rgba(244,63,94,0.5)] backdrop-blur-md">
            <div className="flex items-center justify-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-rose-200">
              <Siren className="h-4 w-4 animate-pulse text-rose-400" />
              BUSTED RISK · {bustedProgress}%
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/60">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-100"
                style={{ width: `${bustedProgress}%` }}
              />
            </div>
          </div>
        )}

        {nearbySwapSpot && (
          <div className="rounded-xl border border-purple-400/60 bg-purple-950/90 px-4 py-2 font-mono text-xs font-bold text-purple-100 shadow-[0_0_24px_rgba(168,85,247,0.4)] backdrop-blur-md">
            Press{" "}
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-cyan-300">
              E
            </span>{" "}
            to Swap to{" "}
            <span className="text-amber-300">
              {nearbySwapSpot.targetVehicle.name}
            </span>{" "}
            (-1 Heat)
          </div>
        )}

        {isDrifting && activeDriftPoints > 0 && (
          <div className="rounded-xl border border-rose-400/50 bg-rose-500/20 px-4 py-1.5 font-mono text-sm font-bold tracking-wider text-rose-200 shadow-[0_0_24px_rgba(244,63,94,0.35)] backdrop-blur-sm">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-amber-300" />
              DRIFTING +{activeDriftPoints}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Row: Left Police Scanner + Center Controls Hint + Right Speedo/Nitro */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        {/* Bottom-Left: Live AI Police Scanner & Fixer Comms */}
        <div className="pointer-events-auto max-w-md space-y-2 rounded-2xl border border-amber-500/30 bg-[#080612]/80 p-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-wider text-amber-400">
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" /> AI Tactical Dispatch (
              {dispatch.tactic})
            </span>
            <span className="text-slate-400">
              {displayVehicle.colorLabel} Rig
            </span>
          </div>
          <p className="font-mono text-xs leading-relaxed text-amber-100">
            {dispatch.callout}
          </p>
          <div className="flex items-center gap-1.5 border-t border-slate-800 pt-1.5 font-mono text-[11px] text-rose-300">
            <Radio className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {missionState?.lastEventMessage ||
                missionPlan.fixerBriefing.briefing}
            </span>
          </div>
        </div>

        {/* Bottom-Center: Compact Driving Keys Pill */}
        <div className="hidden rounded-xl border border-slate-800/90 bg-[#080612]/75 px-3.5 py-2 font-mono text-[11px] text-slate-400 backdrop-blur-md xl:block">
          <span className="text-cyan-300">WASD/Arrows</span> Drive ·{" "}
          <span className="text-rose-300">Space</span> Drift ·{" "}
          <span className="text-amber-300">Shift</span> Nitro ·{" "}
          <span className="text-purple-300">E</span> Swap Car ·{" "}
          <span className="text-white">Esc</span> Pause
        </div>

        {/* Bottom-Right: Digital Speedometer + Nitro + Pause Button */}
        <div className="pointer-events-auto flex items-end gap-3">
          <div className="min-w-[196px] rounded-2xl border border-cyan-500/30 bg-[#080612]/85 px-4 py-3 backdrop-blur-md">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-4xl font-black tracking-tight text-white">
                {speedKmh}
              </span>
              <span className="font-mono text-xs font-semibold text-cyan-400">
                KM/H
              </span>
            </div>

            <div className="mt-2">
              <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
                <span className="flex items-center gap-1 text-slate-400">
                  <Zap
                    className={`h-3 w-3 ${isNitroActive ? "text-cyan-300" : "text-amber-400"}`}
                  />
                  NITRO
                </span>
                <span
                  className={isNitroActive ? "text-cyan-300" : "text-slate-300"}
                >
                  {nitro}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    isNitroActive
                      ? "bg-gradient-to-r from-cyan-300 to-white shadow-[0_0_12px_#22d3ee]"
                      : "bg-gradient-to-r from-amber-400 to-cyan-400"
                  }`}
                  style={{ width: `${nitro}%` }}
                />
              </div>
            </div>

            <div className="mt-2 truncate font-mono text-[10px] text-slate-400">
              {displayVehicle.name}
            </div>
          </div>

          <button
            type="button"
            onClick={onTogglePause}
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-[#080612]/85 text-slate-200 backdrop-blur-md transition hover:border-cyan-400 hover:text-white"
            aria-label="Pause Game"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Pause Overlay Modal */}
      {isPaused && (
        <div
          className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#05040a]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Game Paused"
        >
          <div className="w-full max-w-md rounded-2xl border border-cyan-400/35 bg-[#0b0917]/95 p-6 shadow-2xl">
            <div className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              Solara Bay Telemetry Paused
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white">
              {runKind === "heist"
                ? missionPlan.contract.title
                : "Free Run Cruise"}
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-400">
              District: {district.name} · Drift:{" "}
              {totalDriftScore.toLocaleString()} · Props:{" "}
              {missionState?.propsSmashed || 0}
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-rose-500 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:brightness-110"
              >
                Resume Driving (Esc)
              </button>
              <button
                type="button"
                onClick={onFinishRun}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <Trophy className="h-3.5 w-3.5" /> Finish &amp; View Scorecard
              </button>
              <button
                type="button"
                onClick={onOpenPlanner}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2.5 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Re-Plan Loadout &amp; Rig
              </button>
              <button
                type="button"
                onClick={onExitToTitle}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-xs text-slate-300 transition hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Title Screen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
