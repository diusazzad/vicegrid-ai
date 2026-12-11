import { HEIST_CONTRACTS } from "../constants.js";

export const CONTRACT_ROUTES = {
  neon_courier: {
    objectives: [
      {
        id: "drop_1",
        label: "Encrypted Drop Alpha",
        x: -84,
        z: 0,
        bonusCash: 3500,
      },
      {
        id: "drop_2",
        label: "Encrypted Drop Beta",
        x: 0,
        z: -84,
        bonusCash: 4000,
      },
      {
        id: "drop_3",
        label: "Encrypted Drop Gamma",
        x: -160,
        z: -84,
        bonusCash: 5000,
      },
    ],
    safehouse: {
      id: "safehouse_se",
      label: "Backlot Garage Extraction",
      x: 84,
      z: 84,
    },
    targetTimeSec: 95,
  },
  armored_van_hijack: {
    objectives: [
      {
        id: "convoy_1",
        label: "Convoy Intercept Alpha",
        x: 84,
        z: 0,
        bonusCash: 5500,
      },
      {
        id: "convoy_2",
        label: "Causeway Vault Pin",
        x: 160,
        z: -84,
        bonusCash: 6500,
      },
      {
        id: "convoy_3",
        label: "North Bridge Transfer",
        x: 0,
        z: -160,
        bonusCash: 7500,
      },
    ],
    safehouse: {
      id: "safehouse_sw",
      label: "Dockside Container Extraction",
      x: -84,
      z: 84,
    },
    targetTimeSec: 110,
  },
  dockside_blackout: {
    objectives: [
      {
        id: "relay_1",
        label: "Sabotage Relay Pier 1",
        x: -84,
        z: 160,
        bonusCash: 4500,
      },
      {
        id: "relay_2",
        label: "Sabotage Central Grid",
        x: 0,
        z: 84,
        bonusCash: 5000,
      },
      {
        id: "relay_3",
        label: "Sabotage West Array",
        x: -160,
        z: 84,
        bonusCash: 6000,
      },
    ],
    safehouse: {
      id: "safehouse_se",
      label: "Alleyway Tunnel Extraction",
      x: 84,
      z: 84,
    },
    targetTimeSec: 105,
  },
};

const CHECKPOINT_TRIGGER_RADIUS = 8.5;

export function createInitialMissionState(missionPlan, runKind = "heist") {
  const contractId = missionPlan?.contract?.id || "neon_courier";
  const contract =
    HEIST_CONTRACTS.find((item) => item.id === contractId) ??
    HEIST_CONTRACTS[0];
  const route = CONTRACT_ROUTES[contract.id] ?? CONTRACT_ROUTES.neon_courier;
  const baseHeat =
    runKind === "heist" ? (missionPlan?.approach?.initialHeat ?? 1) : 0;

  return {
    runKind,
    contractId: contract.id,
    contractTitle: contract.title,
    lootMultiplier: missionPlan?.approach?.lootMultiplier ?? 1,
    projectedPayout: missionPlan?.projectedPayout ?? contract.basePayout,
    objectives: route.objectives,
    safehouse: route.safehouse,
    targetTimeSec: route.targetTimeSec,
    currentObjectiveIndex: 0,
    completedObjectives: 0,
    isExtractionPhase: false,
    isComplete: false,
    cashEarned: 0,
    propsSmashed: 0,
    heatStars: baseHeat,
    peakHeatStars: baseHeat,
    lastEventMessage:
      runKind === "heist"
        ? `Head to ${route.objectives[0].label}`
        : "Free Run active — drift boulevards & smash barriers!",
  };
}

export function getActiveWaypoint(missionState) {
  if (
    !missionState ||
    missionState.runKind !== "heist" ||
    missionState.isComplete
  ) {
    return null;
  }
  if (missionState.isExtractionPhase) {
    return {
      ...missionState.safehouse,
      kind: "safehouse",
    };
  }
  const obj = missionState.objectives[missionState.currentObjectiveIndex];
  if (!obj) return null;
  return {
    ...obj,
    kind: "objective",
  };
}

/**
 * Advances mission state when player drives near the active checkpoint or safehouse,
 * and handles cash/heat feedback from destructible props.
 */
export function stepMissionProgress(
  missionState,
  { x, z, newlySmashedProps = 0 },
) {
  if (!missionState || missionState.isComplete) {
    return { missionState, eventType: null };
  }

  let nextState = missionState;
  let eventType = null;

  if (newlySmashedProps > 0) {
    const propBonus = newlySmashedProps * 250;
    const bumpedHeat =
      nextState.runKind === "heist" &&
      nextState.propsSmashed + newlySmashedProps >= 4
        ? Math.min(5, Math.max(nextState.heatStars, 2))
        : nextState.heatStars;

    nextState = {
      ...nextState,
      propsSmashed: nextState.propsSmashed + newlySmashedProps,
      cashEarned: nextState.cashEarned + propBonus,
      heatStars: bumpedHeat,
      peakHeatStars: Math.max(nextState.peakHeatStars, bumpedHeat),
      lastEventMessage: `Smashed +${newlySmashedProps} street prop (+$${propBonus})`,
    };
    eventType = "PROP_SMASH";
  }

  const activeWaypoint = getActiveWaypoint(nextState);
  if (!activeWaypoint) {
    return { missionState: nextState, eventType };
  }

  const dist = Math.hypot(x - activeWaypoint.x, z - activeWaypoint.z);
  if (dist > CHECKPOINT_TRIGGER_RADIUS) {
    return { missionState: nextState, eventType };
  }

  if (activeWaypoint.kind === "objective") {
    const completedCount = nextState.completedObjectives + 1;
    const allDone = completedCount >= nextState.objectives.length;
    const nextHeat = Math.min(
      5,
      Math.max(
        nextState.heatStars,
        1 + Math.floor(completedCount / 2) + (allDone ? 1 : 0),
      ),
    );
    const nextCash =
      nextState.cashEarned +
      Math.round(activeWaypoint.bonusCash * nextState.lootMultiplier);

    nextState = {
      ...nextState,
      currentObjectiveIndex: completedCount,
      completedObjectives: completedCount,
      isExtractionPhase: allDone,
      cashEarned: nextCash,
      heatStars: nextHeat,
      peakHeatStars: Math.max(nextState.peakHeatStars, nextHeat),
      lastEventMessage: allDone
        ? `All drops secured! Escape to ${nextState.safehouse.label}!`
        : `${activeWaypoint.label} complete! Next target locked.`,
    };
    return { missionState: nextState, eventType: "OBJECTIVE_COMPLETE" };
  }

  // Reached Extraction Safehouse
  const totalPayout = nextState.cashEarned + nextState.projectedPayout;
  nextState = {
    ...nextState,
    isComplete: true,
    cashEarned: totalPayout,
    lastEventMessage: `Extraction complete at ${nextState.safehouse.label}!`,
  };
  return { missionState: nextState, eventType: "HEIST_COMPLETE" };
}

export function calculateRunScorecard(
  missionState,
  { elapsedSeconds = 0, totalDriftScore = 0, busted = false } = {},
) {
  const driftBonus = Math.round(totalDriftScore * 2.5);
  const propBonus = (missionState?.propsSmashed || 0) * 250;
  const rawCash = (missionState?.cashEarned || 0) + driftBonus;
  const totalCash = busted ? Math.round(rawCash * 0.35) : rawCash;

  if (busted) {
    return {
      rank: "BUSTED",
      busted: true,
      totalCash,
      driftBonus,
      propBonus,
      totalDriftScore,
      propsSmashed: missionState?.propsSmashed || 0,
      peakHeatStars: missionState?.peakHeatStars || 0,
      elapsedSeconds,
      completedObjectives: missionState?.completedObjectives || 0,
      totalObjectives: missionState?.objectives?.length || 0,
    };
  }

  const targetTime = missionState?.targetTimeSec || 100;
  const timeDelta = targetTime - elapsedSeconds;
  const performancePoints =
    (missionState?.runKind === "heist" && missionState?.isComplete ? 60 : 30) +
    Math.max(0, Math.min(25, Math.round(timeDelta * 0.45))) +
    Math.min(15, Math.round(totalDriftScore / 150)) +
    Math.min(10, missionState?.propsSmashed || 0);

  let rank = "B";
  if (performancePoints >= 85) rank = "S";
  else if (performancePoints >= 68) rank = "A";
  else if (performancePoints < 45) rank = "C";

  return {
    rank,
    busted: false,
    totalCash,
    driftBonus,
    propBonus,
    totalDriftScore,
    propsSmashed: missionState?.propsSmashed || 0,
    peakHeatStars: missionState?.peakHeatStars || 0,
    elapsedSeconds,
    completedObjectives: missionState?.completedObjectives || 0,
    totalObjectives: missionState?.objectives?.length || 0,
  };
}
