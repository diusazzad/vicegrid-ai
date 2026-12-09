import React, { useEffect, useRef, useState } from "react";
import { mountSolaraEngine } from "./game/world/SolaraScene.js";
import TitleScreen from "./components/TitleScreen.jsx";
import HeistPlanningModal from "./components/HeistPlanningModal.jsx";
import DrivingHud from "./components/DrivingHud.jsx";
import { buildMissionPlan } from "./game/ai/tacticalEngine.js";

export default function App() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);

  const [screenMode, setScreenMode] = useState("title"); // 'title' | 'planning' | 'playing'
  const [runKind, setRunKind] = useState("heist"); // 'heist' | 'freerun'
  const [isPaused, setIsPaused] = useState(false);
  const [planSelection, setPlanSelection] = useState({
    contractId: "neon_courier",
    approachId: "stealth",
    vehicleId: "neon_coupe",
    districtId: "neon_strip",
  });
  const [launchedPlan, setLaunchedPlan] = useState(null);
  const [telemetry, setTelemetry] = useState(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;
    const engine = mountSolaraEngine(el, {
      onTelemetry: (nextTelemetry) => setTelemetry(nextTelemetry),
      onPauseToggle: () => {
        setIsPaused((prev) => {
          const next = !prev;
          engine.setPaused(next);
          return next;
        });
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const startDriveSession = (plan, kind) => {
    setRunKind(kind);
    setLaunchedPlan(plan);
    setIsPaused(false);
    setScreenMode("playing");
    engineRef.current?.startSession(plan);
  };

  const handleLaunchHeist = (plan) => {
    startDriveSession(plan, "heist");
  };

  const handleStartFreeRun = () => {
    const plan = buildMissionPlan(planSelection);
    startDriveSession(plan, "freerun");
  };

  const handleTogglePause = () => {
    setIsPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next);
      return next;
    });
  };

  const handleOpenPlannerFromHud = () => {
    engineRef.current?.stopSession();
    setIsPaused(false);
    setScreenMode("planning");
  };

  const handleExitToTitle = () => {
    engineRef.current?.stopSession();
    setIsPaused(false);
    setTelemetry(null);
    setScreenMode("title");
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#07060d]">
      <div
        ref={mountRef}
        className="absolute inset-0"
        aria-label="Solara Bay 3D Viewport"
      />

      {screenMode !== "playing" && (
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

      {screenMode === "playing" && (
        <DrivingHud
          missionPlan={launchedPlan}
          runKind={runKind}
          telemetry={telemetry}
          isPaused={isPaused}
          onTogglePause={handleTogglePause}
          onOpenPlanner={handleOpenPlannerFromHud}
          onExitToTitle={handleExitToTitle}
        />
      )}
    </div>
  );
}
