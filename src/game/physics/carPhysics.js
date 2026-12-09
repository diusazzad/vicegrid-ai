import { VEHICLE_CLASSES } from '../constants.js';
import { CITY_BLOCKS, WORLD_BOUNDS, getSpawnPoint } from '../world/cityLayout.js';

export function getVehicleSpec(vehicleId = 'neon_coupe') {
  return VEHICLE_CLASSES.find((v) => v.id === vehicleId) ?? VEHICLE_CLASSES[0];
}

export function createInitialCarState({
  vehicleId = 'neon_coupe',
  districtId = 'neon_strip',
} = {}) {
  const spawn = getSpawnPoint(districtId);
  return {
    vehicleId,
    x: spawn.x,
    z: spawn.z,
    yaw: spawn.yaw,
    vx: 0,
    vz: 0,
    speedKmh: 0,
    forwardSpeed: 0,
    lateralSpeed: 0,
    nitro: 100,
    isDrifting: false,
    isBraking: false,
    isNitroActive: false,
    activeDriftPoints: 0,
    totalDriftScore: 0,
    impactIntensity: 0,
  };
}

/**
 * Pure arcade vehicle physics step (unit-testable outside Three.js).
 * Forward axis at yaw=0 points toward -Z; +yaw turns counter-clockwise (left).
 */
export function stepCarPhysics(
  state,
  input = {},
  dt = 1 / 60,
  obstacles = CITY_BLOCKS,
) {
  const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
  const spec = getVehicleSpec(state.vehicleId);

  const throttle = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
  const steer = (input.left ? 1 : 0) - (input.right ? 1 : 0);
  const handbrake = Boolean(input.drift);
  const wantsNitro = Boolean(input.nitro) && throttle > 0 && state.nitro > 1;

  // Convert topSpeed rating (76..94) into m/s (~34..43 m/s -> 122..155 km/h base, higher with nitro)
  const baseMaxSpeed = 16 + spec.topSpeed * 0.3;
  const maxForwardSpeed = wantsNitro ? baseMaxSpeed * 1.28 : baseMaxSpeed;
  const maxReverseSpeed = baseMaxSpeed * 0.42;
  const accelRate = (24 + spec.topSpeed * 0.25) * (wantsNitro ? 1.55 : 1);
  const brakeRate = 42;

  const fx = -Math.sin(state.yaw);
  const fz = -Math.cos(state.yaw);
  const rx = Math.cos(state.yaw);
  const rz = -Math.sin(state.yaw);

  let forwardSpeed = state.vx * fx + state.vz * fz;
  let lateralSpeed = state.vx * rx + state.vz * rz;

  if (throttle > 0) {
    forwardSpeed += accelRate * clampedDt;
  } else if (throttle < 0) {
    if (forwardSpeed > 1.5) {
      forwardSpeed -= brakeRate * clampedDt;
    } else {
      forwardSpeed -= accelRate * 0.65 * clampedDt;
    }
  } else {
    // Gentle rolling resistance
    forwardSpeed *= Math.max(0, 1 - 1.35 * clampedDt);
  }

  if (handbrake && Math.abs(forwardSpeed) > 2) {
    forwardSpeed *= Math.max(0, 1 - 0.95 * clampedDt);
  }

  forwardSpeed = Math.max(-maxReverseSpeed, Math.min(maxForwardSpeed, forwardSpeed));

  // Speed-sensitive steering
  const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 9);
  const reverseSign = forwardSpeed >= -0.5 ? 1 : -1;
  const driftTurnBoost = handbrake ? 1.32 : 1.0;
  const steerRate = (2.1 + (spec.driftGrip / 100) * 0.75) * driftTurnBoost;
  const nextYaw = state.yaw + steer * steerRate * speedFactor * reverseSign * clampedDt;

  // Lateral grip: tight during normal driving, loose during handbrake drift
  const normalGrip = 5.5 + (spec.driftGrip / 100) * 5.0;
  const activeGrip = handbrake ? 1.8 : normalGrip;
  lateralSpeed *= Math.max(0, 1 - activeGrip * clampedDt);

  const nfx = -Math.sin(nextYaw);
  const nfz = -Math.cos(nextYaw);
  const nrx = Math.cos(nextYaw);
  const nrz = -Math.sin(nextYaw);

  let nextVx = nfx * forwardSpeed + nrx * lateralSpeed;
  let nextVz = nfz * forwardSpeed + nrz * lateralSpeed;
  let nextX = state.x + nextVx * clampedDt;
  let nextZ = state.z + nextVz * clampedDt;

  let impactIntensity = Math.max(0, (state.impactIntensity || 0) - clampedDt * 3.5);
  const carRadius = 1.9;

  // World boundary containment
  if (nextX < WORLD_BOUNDS.minX + carRadius) {
    nextX = WORLD_BOUNDS.minX + carRadius;
    nextVx = Math.abs(nextVx) * 0.45;
    impactIntensity = Math.max(impactIntensity, 0.5);
  } else if (nextX > WORLD_BOUNDS.maxX - carRadius) {
    nextX = WORLD_BOUNDS.maxX - carRadius;
    nextVx = -Math.abs(nextVx) * 0.45;
    impactIntensity = Math.max(impactIntensity, 0.5);
  }

  if (nextZ < WORLD_BOUNDS.minZ + carRadius) {
    nextZ = WORLD_BOUNDS.minZ + carRadius;
    nextVz = Math.abs(nextVz) * 0.45;
    impactIntensity = Math.max(impactIntensity, 0.5);
  } else if (nextZ > WORLD_BOUNDS.maxZ - carRadius) {
    nextZ = WORLD_BOUNDS.maxZ - carRadius;
    nextVz = -Math.abs(nextVz) * 0.45;
    impactIntensity = Math.max(impactIntensity, 0.5);
  }

  // AABB vs Circle resolution against city blocks
  for (const box of obstacles) {
    const halfW = box.w / 2;
    const halfD = box.d / 2;
    const closestX = Math.max(box.x - halfW, Math.min(nextX, box.x + halfW));
    const closestZ = Math.max(box.z - halfD, Math.min(nextZ, box.z + halfD));
    const dx = nextX - closestX;
    const dz = nextZ - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < carRadius * carRadius) {
      let nx = 0;
      let nz = 0;
      let penetration = carRadius;

      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        nx = dx / dist;
        nz = dz / dist;
        penetration = carRadius - dist;
      } else {
        nx = 1;
        nz = 0;
      }

      nextX += nx * penetration;
      nextZ += nz * penetration;

      const vn = nextVx * nx + nextVz * nz;
      if (vn < 0) {
        const restitution = 0.35;
        nextVx -= (1 + restitution) * vn * nx;
        nextVz -= (1 + restitution) * vn * nz;
        // Durability keeps more momentum after scrapes
        const retain = 0.65 + (spec.durability / 100) * 0.25;
        nextVx *= retain;
        nextVz *= retain;
        impactIntensity = Math.max(impactIntensity, Math.min(1, Math.abs(vn) / 20));
      }
    }
  }

  const speedMs = Math.hypot(nextVx, nextVz);
  const speedKmh = Math.round(speedMs * 3.6);
  const isDrifting = (handbrake && speedKmh > 32) || (Math.abs(lateralSpeed) > 4.2 && speedKmh > 38);

  let nextNitro = state.nitro;
  if (wantsNitro) {
    nextNitro = Math.max(0, nextNitro - 26 * clampedDt);
  } else {
    const regenRate = isDrifting ? 14 : 6.5;
    nextNitro = Math.min(100, nextNitro + regenRate * clampedDt);
  }

  let activeDriftPoints = state.activeDriftPoints || 0;
  let totalDriftScore = state.totalDriftScore || 0;
  if (isDrifting) {
    activeDriftPoints += Math.round((Math.abs(lateralSpeed) * 14 + speedKmh * 0.6) * clampedDt * 2.5);
  } else if (activeDriftPoints > 0) {
    totalDriftScore += activeDriftPoints;
    activeDriftPoints = 0;
  }

  return {
    vehicleId: state.vehicleId,
    x: nextX,
    z: nextZ,
    yaw: nextYaw,
    vx: nextVx,
    vz: nextVz,
    speedKmh,
    forwardSpeed,
    lateralSpeed,
    nitro: nextNitro,
    isDrifting,
    isBraking: throttle < 0 || handbrake,
    isNitroActive: wantsNitro,
    activeDriftPoints,
    totalDriftScore,
    impactIntensity,
  };
}
