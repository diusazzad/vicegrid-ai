import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ShieldAlert, Radio, CheckCircle2 } from "lucide-react";
import { mountSolaraPreview } from "./game/world/SolaraScene.js";
import TitleScreen from "./components/TitleScreen.jsx";
import HeistPlanningModal from "./components/HeistPlanningModal.jsx";
import { buildMissionPlan } from "./game/ai/tacticalEngine.js";

export default function App() {
  const mountRef = useRef(null);
  const [screenMode, setScreenMode] = useState("title"); // 'title' | 'planning' | 'staged'
  const [runKind, setRunKind] = useState("heist"); // 'heist' | 'freerun'
  const [planSelection, setPlanSelection] = useState({
    contractId: "neon_courier",
    approachId: "stealth",
    vehicleId: "neon_coupe",
    districtId: "neon_strip",
  });
  const [launchedPlan, setLaunchedPlan] = useState(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;
    const cleanup = mountSolaraPreview(el);
    return () => cleanup();
  }, []);

  const handleLaunchHeist = (plan) => {
    setRunKind("heist");
    setLaunchedPlan(plan);
    setScreenMode("staged");
  };

  const handleStartFreeRun = () => {
    setRunKind("freerun");
    setLaunchedPlan(buildMissionPlan(planSelection));
    setScreenMode("staged");
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#07060d]">
      <div
        ref={mountRef}
        className="absolute inset-0"
        aria-label="Solara Bay 3D Viewport"
      />

      {screenMode !== "staged" && (
        <TitleScreen
          planSelection={planSelection}
          onSelectDistrict={(districtId) =>
            setPlanSelection((prev) => ({ ...prev, districtId }))
          }
          onOpenPlanner={() => setScreenMode("planning")}
          onStartFreeRun={handleStartFreeRun}
        />
      )}

      <HeistPlanningModal
        isOpen={screenMode === "planning"}
        planSelection={planSelection}
        onChangeSelection={setPlanSelection}
        onClose={() => setScreenMode("title")}
        onLaunchHeist={handleLaunchHeist}
      />

      {/* Staged Deployment Banner (bridges Step 1 UI -> upcoming Step 2 HUD & Milestone 1 Driving) */}
      {screenMode === "staged" && launchedPlan && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6">
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/40 bg-[#090713]/85 px-5 py-3 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                  {runKind === "heist"
                    ? "Heist Mission Locked"
                    : "Free Run Cruise Staged"}
                </div>
                <div className="text-sm font-bold text-white">
                  {launchedPlan.contract.title} · {launchedPlan.district.name} ·{" "}
                  <span className="text-amber-300">
                    {launchedPlan.vehicle.name}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScreenMode("planning")}
                className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs text-cyan-200 transition hover:bg-cyan-500/25"
              >
                Re-Plan Loadout
              </button>
              <button
                type="button"
                onClick={() => setScreenMode("title")}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Title Screen
              </button>
            </div>
          </div>

          <div className="pointer-events-auto mx-auto max-w-2xl rounded-2xl border border-rose-500/35 bg-[#090713]/85 p-5 text-center shadow-2xl backdrop-blur-md">
            <div className="mb-2 flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-widest text-rose-400">
              <Radio className="h-4 w-4" /> Step 1 UI Verified · Ready for Step
              2 Driving HUD
            </div>
            <p className="font-mono text-xs leading-relaxed text-slate-200">
              {launchedPlan.fixerBriefing.briefing}
            </p>
            <div className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 font-mono text-xs text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{launchedPlan.initialDispatch.callout}</span>
            </div>
          </div>

          <div className="text-center font-mono text-xs text-slate-400">
            Projected Payout: ${launchedPlan.projectedPayout.toLocaleString()} ·
            Approach: {launchedPlan.approach.label}
          </div>
        </div>
      )}
    </div>
  );
}
