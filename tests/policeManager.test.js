import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY_BLOCKS, SWAP_SPOTS } from '../src/game/world/cityLayout.js';
import { createInitialCarState } from '../src/game/physics/carPhysics.js';
import {
  createInitialPoliceSystem,
  executeVehicleSwap,
  findNearbySwapSpot,
  getDesiredPoliceCount,
  stepPoliceSystem,
} from '../src/game/ai/policeManager.js';
import { calculateRunScorecard } from '../src/game/missions/missionEngine.js';

test('all 4 blind-spot swap car locations sit cleanly outside city blocks', () => {
  assert.equal(SWAP_SPOTS.length, 4);
  for (const spot of SWAP_SPOTS) {
    for (const block of CITY_BLOCKS) {
      const overlapsX = Math.abs(spot.x - block.x) < block.w / 2 + 2.5;
      const overlapsZ = Math.abs(spot.z - block.z) < block.d / 2 + 2.5;
      assert.equal(
        overlapsX && overlapsZ,
        false,
        `Swap spot ${spot.id} overlaps block at (${block.x}, ${block.z})`,
      );
    }
  }
});

test('getDesiredPoliceCount scales cruiser fleet with active Heat Stars', () => {
  assert.equal(getDesiredPoliceCount(0), 0);
  assert.equal(getDesiredPoliceCount(1), 1);
  assert.equal(getDesiredPoliceCount(2), 2);
  assert.equal(getDesiredPoliceCount(3), 2);
  assert.equal(getDesiredPoliceCount(4), 3);
  assert.equal(getDesiredPoliceCount(5), 3);
});

test('stepPoliceSystem spawns intercept roadblocks at high speed and busts boxed-in stationary suspects', () => {
  let police = createInitialPoliceSystem(2);
  assert.equal(police.units.length, 2);

  // Fast car triggers predictive roadblock at 2+ stars
  const fastCar = {
    ...createInitialCarState({ vehicleId: 'neon_coupe', districtId: 'neon_strip' }),
    x: 0,
    z: 0,
    vx: 0,
    vz: -35,
    speedKmh: 126,
  };
  const highSpeedStep = stepPoliceSystem(police, fastCar, 2, 1 / 60, []);
  police = highSpeedStep.policeState;
  assert.ok(police.roadblock !== null, 'Expected predictive roadblock ahead of high-speed car');

  // Pin a stopped car with a cruiser at < 5m for ~3.2s to verify busted trigger
  police.units[0].x = 2.0;
  police.units[0].z = 0;
  const stoppedCar = {
    ...createInitialCarState(),
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    speedKmh: 0,
  };

  for (let i = 0; i < 200; i++) {
    const res = stepPoliceSystem(police, stoppedCar, 2, 1 / 60, []);
    police = res.policeState;
    if (police.isBusted) break;
  }

  assert.equal(police.isBusted, true);
  assert.equal(police.bustedProgress, 100);

  const bustedCard = calculateRunScorecard({ cashEarned: 10000, propsSmashed: 2, peakHeatStars: 2 }, { busted: true });
  assert.equal(bustedCard.rank, 'BUSTED');
  assert.equal(bustedCard.totalCash, 3500);
});

test('executeVehicleSwap switches vehicle, clears busted progress, drops heat, and confuses police', () => {
  const spot = SWAP_SPOTS[0]; // backlot spot -> v8_interceptor
  const car = {
    ...createInitialCarState({ vehicleId: 'neon_coupe' }),
    x: spot.x + 2,
    z: spot.z,
    nitro: 40,
  };
  const police = {
    ...createInitialPoliceSystem(3),
    bustedProgress: 75,
  };
  const mission = {
    runKind: 'heist',
    heatStars: 3,
    lastEventMessage: '',
  };

  const nearby = findNearbySwapSpot(car, car.vehicleId);
  assert.ok(nearby && nearby.id === spot.id);

  const swapped = executeVehicleSwap(police, car, mission);
  assert.equal(swapped.swapped, true);
  assert.equal(swapped.carState.vehicleId, 'v8_interceptor');
  assert.equal(swapped.missionState.heatStars, 2);
  assert.equal(swapped.policeState.bustedProgress, 0);
  assert.ok(swapped.policeState.confusionTimer > 5);
});
