import React, { useEffect, useRef, useState } from "react";
import { mountSolaraEngine } from "./game/world/SolaraScene.js";
import TitleScreen from "./components/TitleScreen.jsx";
import HeistPlanningModal from "./components/HeistPlanningModal.jsx";
import DrivingHud from "./components/DrivingHud.jsx";
import RunScorecardModal from "./components/RunScorecardModal.jsx";
import { buildMissionPlan } from "./game/ai/tacticalEngine.js";

export default function App() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);

  const [screenMode, setScreenMode] = useState("title"); // 'title' | 'planning' | 'playing' | 'scorecard'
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
  const [scorecard, setScorecard] = useState(null);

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
      onMissionComplete: (finalScorecard) => {
        setScorecard(finalScorecard);
        setIsPaused(false);
        setScreenMode("scorecard");
      },
      onBusted: (bustedScorecard) => {
        setScorecard(bustedScorecard);
        setIsPaused(false);
        setScreenMode("scorecard");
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
    setScorecard(null);
    setIsPaused(false);
    setScreenMode("playing");
    engineRef.current?.startSession(plan, kind);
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

  const handleFinishRun = () => {
    const summary = engineRef.current?.finishRun();
    if (summary) {
      setScorecard(summary);
      setIsPaused(false);
      setScreenMode("scorecard");
    }
  };

  const handleOpenPlannerFromHud = () => {
    engineRef.current?.stopSession();
    setIsPaused(false);
    setScorecard(null);
    setScreenMode("planning");
  };

  const handleExitToTitle = () => {
    engineRef.current?.stopSession();
    setIsPaused(false);
    setTelemetry(null);
    setScorecard(null);
    setScreenMode("title");
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#07060d]">
      <div
        ref={mountRef}
        className="absolute inset-0"
        aria-label="Solara Bay 3D Viewport"
      />

      {(screenMode === "title" || screenMode === "planning") && (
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
          onFinishRun={handleFinishRun}
          onOpenPlanner={handleOpenPlannerFromHud}
          onExitToTitle={handleExitToTitle}
        />
      )}

      {screenMode === "scorecard" && (
        <RunScorecardModal
          scorecard={scorecard}
          missionPlan={launchedPlan}
          runKind={runKind}
          onReplay={() => startDriveSession(launchedPlan, runKind)}
          onPlanNext={handleOpenPlannerFromHud}
          onExitToTitle={handleExitToTitle}
        />
      )}
    </div>
  );
}
