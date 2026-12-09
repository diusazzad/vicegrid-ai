import test from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICTS } from '../src/game/constants.js';
import {
  CITY_BLOCKS,
  WORLD_BOUNDS,
  getDistrictAt,
  getSpawnPoint,
} from '../src/game/world/cityLayout.js';
import { createInitialCarState, stepCarPhysics } from '../src/game/physics/carPhysics.js';

test('getDistrictAt resolves all 4 quadrant districts accurately', () => {
  assert.equal(getDistrictAt(-80, -80).id, 'neon_strip');
  assert.equal(getDistrictAt(-80, 80).id, 'harbor_docks');
  assert.equal(getDistrictAt(80, -80).id, 'palm_causeway');
  assert.equal(getDistrictAt(80, 80).id, 'backlot_alleys');
});

test('all district spawn points start on open roads clear of city blocks', () => {
  const clearance = 3.5;
  for (const district of DISTRICTS) {
    const spawn = getSpawnPoint(district.id);
    for (const block of CITY_BLOCKS) {
      const overlapsX = Math.abs(spawn.x - block.x) < block.w / 2 + clearance;
      const overlapsZ = Math.abs(spawn.z - block.z) < block.d / 2 + clearance;
      assert.equal(
        overlapsX && overlapsZ,
        false,
        `Spawn in ${district.id} overlaps building at (${block.x}, ${block.z})`,
      );
    }
  }
});

test('stepCarPhysics accelerates forward, triggers nitro drain, and accumulates drift score', () => {
  let car = createInitialCarState({ vehicleId: 'neon_coupe', districtId: 'neon_strip' });

  // Accelerate straight for 1.5s
  for (let i = 0; i < 90; i++) {
    car = stepCarPhysics(car, { forward: true }, 1 / 60, []);
  }
  assert.ok(car.speedKmh > 90, `Expected high speed, got ${car.speedKmh}`);
  assert.ok(car.z < -84, 'Expected car heading north (-Z) from Neon Strip spawn');

  // Engage nitro boost
  const speedBeforeNitro = car.speedKmh;
  for (let i = 0; i < 30; i++) {
    car = stepCarPhysics(car, { forward: true, nitro: true }, 1 / 60, []);
  }
  assert.ok(car.nitro < 100, 'Expected nitro meter to drain when active');
  assert.ok(car.speedKmh >= speedBeforeNitro, 'Expected nitro to boost or maintain higher speed');

  // Initiate handbrake drift turn
  for (let i = 0; i < 45; i++) {
    car = stepCarPhysics(car, { forward: true, left: true, drift: true }, 1 / 60, []);
  }
  assert.ok(car.activeDriftPoints > 0 || car.totalDriftScore > 0, 'Expected drift points accumulated');
});

test('stepCarPhysics resolves world bounds and obstacle collisions safely', () => {
  let car = createInitialCarState({ vehicleId: 'v8_interceptor', districtId: 'neon_strip' });
  car.x = WORLD_BOUNDS.maxX - 0.5;
  car.vx = 25;

  car = stepCarPhysics(car, { forward: true }, 1 / 60, []);
  assert.ok(car.x <= WORLD_BOUNDS.maxX - 1.5, 'Car should remain inside world bounds');

  // Obstacle push-out check
  const testBlock = [{ x: 0, z: 0, w: 10, d: 10, h: 10 }];
  car = createInitialCarState();
  car.x = 5.5;
  car.z = 0;
  car.vx = -20;
  car.vz = 0;
  car = stepCarPhysics(car, {}, 1 / 60, testBlock);
  assert.ok(car.x >= 5 + 1.8, 'Car should be pushed outside obstacle AABB');
});
