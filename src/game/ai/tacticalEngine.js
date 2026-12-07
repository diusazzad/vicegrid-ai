import {
  DISTRICTS,
  HEIST_APPROACHES,
  HEIST_CONTRACTS,
  VEHICLE_CLASSES,
} from "../constants.js";

/**
 * Deterministic Tactical Heat & Dialogue Engine (Zero-Paywall Fallback).
 * Computes predictive police dispatch calls and Fixer Mireya hints from live telemetry.
 */
export function evaluateDispatchState({
  districtId = "neon_strip",
  speedKmh = 0,
  heatStars = 1,
  vehicleColor = "Teal",
  vehicleName = "Coupe",
  usingAlleys = false,
}) {
  const district = DISTRICTS.find((d) => d.id === districtId) ?? DISTRICTS[0];
  const clampedHeat = Math.max(0, Math.min(5, Math.round(heatStars)));

  let tactic = "PATROL_SWEEP";
  if (clampedHeat >= 4) {
    tactic = "HELI_PINCER_BLOCKADE";
  } else if (usingAlleys || district.id === "backlot_alleys") {
    tactic = "ALLEY_CONTAINMENT";
  } else if (speedKmh >= 130) {
    tactic = "HIGHWAY_INTERCEPT_ROADBLOCK";
  } else if (clampedHeat >= 2) {
    tactic = "PERIMETER_PURSUIT";
  }

  const calloutByTactic = {
    PATROL_SWEEP: `Dispatch: Routine units scanning ${district.name} for a ${vehicleColor} ${vehicleName}.`,
    PERIMETER_PURSUIT: `Dispatch: Visual on ${vehicleColor} ${vehicleName} in ${district.name} — tighten sector grid!`,
    ALLEY_CONTAINMENT: `Dispatch: Suspect cutting ${district.name} blind spots in a ${vehicleColor} ${vehicleName} — seal exits!`,
    HIGHWAY_INTERCEPT_ROADBLOCK: `Dispatch: High-velocity target (${Math.round(speedKmh)} km/h) exiting ${district.name} — deploy ahead roadblock!`,
    HELI_PINCER_BLOCKADE: `Dispatch: Code Red ${clampedHeat}-Star Heat! Scramble Air-1 spotlight and box ${district.name}!`,
  };

  return {
    heatStars: clampedHeat,
    district: district.name,
    tactic,
    callout: calloutByTactic[tactic],
    roadblockRecommended:
      tactic === "HIGHWAY_INTERCEPT_ROADBLOCK" ||
      tactic === "HELI_PINCER_BLOCKADE",
  };
}

export function getFixerBriefing(approachId = "stealth") {
  const approach =
    HEIST_APPROACHES.find((item) => item.id === approachId) ??
    HEIST_APPROACHES[0];

  return {
    fixer: "Mireya",
    approachId: approach.id,
    approachLabel: approach.label,
    lootMultiplier: approach.lootMultiplier,
    initialHeat: approach.initialHeat,
    dispatchNote: approach.dispatchNote,
    briefing: `Mireya: "${approach.fixerNote}"`,
  };
}

export function buildMissionPlan({
  contractId = "neon_courier",
  approachId = "stealth",
  vehicleId = "neon_coupe",
  districtId,
} = {}) {
  const contract =
    HEIST_CONTRACTS.find((item) => item.id === contractId) ??
    HEIST_CONTRACTS[0];
  const approach =
    HEIST_APPROACHES.find((item) => item.id === approachId) ??
    HEIST_APPROACHES[0];
  const vehicle =
    VEHICLE_CLASSES.find((item) => item.id === vehicleId) ?? VEHICLE_CLASSES[0];
  const district =
    DISTRICTS.find(
      (item) => item.id === (districtId || contract.targetDistrict),
    ) ?? DISTRICTS[0];

  const projectedPayout = Math.round(
    contract.basePayout * approach.lootMultiplier,
  );
  const initialDispatch = evaluateDispatchState({
    districtId: district.id,
    speedKmh: vehicle.topSpeed >= 90 ? 132 : 88,
    heatStars: approach.initialHeat,
    vehicleColor: vehicle.colorLabel,
    vehicleName: vehicle.name,
    usingAlleys: district.id === "backlot_alleys" || approach.id === "stealth",
  });

  return {
    contract,
    approach,
    vehicle,
    district,
    projectedPayout,
    fixerBriefing: getFixerBriefing(approach.id),
    initialDispatch,
  };
}
