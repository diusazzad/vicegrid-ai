import test from "node:test";
import assert from "node:assert/strict";
import {
  DISTRICTS,
  VEHICLE_CLASSES,
  HEIST_APPROACHES,
  HEIST_CONTRACTS,
} from "../src/game/constants.js";
import {
  evaluateDispatchState,
  getFixerBriefing,
  buildMissionPlan,
} from "../src/game/ai/tacticalEngine.js";

test("Solara Bay core constants expose 4 districts, 3 vehicle classes, 3 contracts, and 3 approaches", () => {
  assert.equal(DISTRICTS.length, 4);
  assert.equal(VEHICLE_CLASSES.length, 3);
  assert.equal(HEIST_CONTRACTS.length, 3);
  assert.equal(HEIST_APPROACHES.length, 3);
});

test("evaluateDispatchState triggers highway intercept roadblock at high speed", () => {
  const result = evaluateDispatchState({
    districtId: "neon_strip",
    speedKmh: 145,
    heatStars: 2,
    vehicleColor: "Teal",
    vehicleName: "Coupe",
  });

  assert.equal(result.tactic, "HIGHWAY_INTERCEPT_ROADBLOCK");
  assert.equal(result.roadblockRecommended, true);
  assert.match(result.callout, /Neon Strip/);
  assert.match(result.callout, /145 km\/h/);
});

test("evaluateDispatchState switches to alley containment inside Backlot Alleys", () => {
  const result = evaluateDispatchState({
    districtId: "backlot_alleys",
    speedKmh: 72,
    heatStars: 2,
    usingAlleys: true,
  });

  assert.equal(result.tactic, "ALLEY_CONTAINMENT");
  assert.equal(result.roadblockRecommended, false);
});

test("evaluateDispatchState escalates to helicopter pincer blockade at 4+ stars", () => {
  const result = evaluateDispatchState({
    districtId: "palm_causeway",
    speedKmh: 160,
    heatStars: 5,
  });

  assert.equal(result.tactic, "HELI_PINCER_BLOCKADE");
  assert.equal(result.heatStars, 5);
  assert.equal(result.roadblockRecommended, true);
});

test("getFixerBriefing returns Mireya tactical metadata with safe fallback", () => {
  const brute = getFixerBriefing("brute");
  assert.equal(brute.fixer, "Mireya");
  assert.equal(brute.lootMultiplier, 1.4);

  const fallback = getFixerBriefing("unknown_id");
  assert.equal(fallback.approachId, "stealth");
});

test("buildMissionPlan computes projected payout and initial dispatch preview", () => {
  const plan = buildMissionPlan({
    contractId: "armored_van_hijack",
    approachId: "brute",
    vehicleId: "v8_interceptor",
    districtId: "palm_causeway",
  });

  assert.equal(plan.contract.title, "Armored Van Hijack");
  assert.equal(plan.projectedPayout, 58800);
  assert.equal(plan.vehicle.colorLabel, "Crimson");
  assert.equal(plan.initialDispatch.heatStars, 2);
  assert.match(plan.initialDispatch.callout, /Palm Causeway/);
});
