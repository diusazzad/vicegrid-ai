import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY_BLOCKS, STREET_PROPS } from '../src/game/world/cityLayout.js';
import { buildMissionPlan } from '../src/game/ai/tacticalEngine.js';
import {
  CONTRACT_ROUTES,
  calculateRunScorecard,
  createInitialMissionState,
  getActiveWaypoint,
  stepMissionProgress,
} from '../src/game/missions/missionEngine.js';

function assertPointClearOfBuildings(x, z, clearance, label) {
  for (const block of CITY_BLOCKS) {
    const overlapsX = Math.abs(x - block.x) < block.w / 2 + clearance;
    const overlapsZ = Math.abs(z - block.z) < block.d / 2 + clearance;
    assert.equal(
      overlapsX && overlapsZ,
      false,
      `${label} at (${x}, ${z}) overlaps city block at (${block.x}, ${block.z})`,
    );
  }
}

test('all heist contract checkpoints, safehouses, and street props are clear of buildings', () => {
  for (const [contractId, route] of Object.entries(CONTRACT_ROUTES)) {
    route.objectives.forEach((wp, idx) => {
      assertPointClearOfBuildings(wp.x, wp.z, 3.0, `${contractId} objective ${idx + 1}`);
    });
    assertPointClearOfBuildings(
      route.safehouse.x,
      route.safehouse.z,
      3.0,
      `${contractId} safehouse`,
    );
  }

  for (const prop of STREET_PROPS) {
    assertPointClearOfBuildings(prop.x, prop.z, 1.0, `street prop ${prop.id}`);
  }
});

test('stepMissionProgress advances through all 3 drops, extraction, and completion', () => {
  const plan = buildMissionPlan({
    contractId: 'neon_courier',
    approachId: 'stealth',
    vehicleId: 'neon_coupe',
  });
  let state = createInitialMissionState(plan, 'heist');

  assert.equal(state.completedObjectives, 0);
  assert.equal(getActiveWaypoint(state).id, 'drop_1');

  // Smash 4 street props to trigger bonus cash & Heat escalation
  const smashStep = stepMissionProgress(state, { x: 0, z: 0, newlySmashedProps: 4 });
  state = smashStep.missionState;
  assert.equal(state.propsSmashed, 4);
  assert.equal(state.cashEarned, 1000);
  assert.equal(state.heatStars, 2);

  // Hit all 3 objectives
  for (let i = 0; i < 3; i++) {
    const wp = getActiveWaypoint(state);
    assert.equal(wp.kind, 'objective');
    const step = stepMissionProgress(state, { x: wp.x, z: wp.z });
    state = step.missionState;
    assert.equal(step.eventType, 'OBJECTIVE_COMPLETE');
  }

  assert.equal(state.completedObjectives, 3);
  assert.equal(state.isExtractionPhase, true);

  const safehouse = getActiveWaypoint(state);
  assert.equal(safehouse.kind, 'safehouse');

  const finalStep = stepMissionProgress(state, { x: safehouse.x, z: safehouse.z });
  state = finalStep.missionState;
  assert.equal(finalStep.eventType, 'HEIST_COMPLETE');
  assert.equal(state.isComplete, true);
  assert.ok(state.cashEarned > plan.projectedPayout);
});

test('calculateRunScorecard computes S rank for fast, stylish completion', () => {
  const plan = buildMissionPlan({ contractId: 'dockside_blackout', approachId: 'decoy' });
  let state = createInitialMissionState(plan, 'heist');
  state = {
    ...state,
    completedObjectives: 3,
    isComplete: true,
    cashEarned: 52000,
    propsSmashed: 6,
    peakHeatStars: 3,
  };

  const card = calculateRunScorecard(state, {
    elapsedSeconds: 58,
    totalDriftScore: 1800,
  });

  assert.equal(card.rank, 'S');
  assert.equal(card.driftBonus, 4500);
  assert.equal(card.totalCash, 56500);
});
