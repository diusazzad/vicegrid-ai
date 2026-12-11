import { VEHICLE_CLASSES } from "../constants.js";
import { CITY_BLOCKS, SWAP_SPOTS, WORLD_BOUNDS } from "../world/cityLayout.js";

const POLICE_SPAWN_RING = [
  { x: 0, z: -158, yaw: 0 },
  { x: -158, z: 0, yaw: -Math.PI / 2 },
  { x: 158, z: 0, yaw: Math.PI / 2 },
];

export const SWAP_INTERACT_RADIUS = 9.5;
export const BUSTED_RADIUS = 7.5;
export const BUSTED_THRESHOLD_SEC = 3.0;

/**
 * Resolves desired police unit count from active Heat Stars.
 */
export function getDesiredPoliceCount(heatStars = 0) {
  if (heatStars <= 0) return 0;
  if (heatStars === 1) return 1;
  if (heatStars <= 3) return 2;
  return 3;
}

export function createInitialPoliceSystem(initialHeat = 1) {
  const count = getDesiredPoliceCount(initialHeat);
  const units = [];
  for (let i = 0; i < count; i++) {
    const pt = POLICE_SPAWN_RING[i % POLICE_SPAWN_RING.length];
    units.push({
      id: `unit_${i + 1}`,
      x: pt.x,
      z: pt.z,
      vx: 0,
      vz: 0,
      yaw: pt.yaw,
      speedMs: 0,
      role: i === 0 ? "INTERCEPTOR" : "PURSUIT",
    });
  }

  return {
    units,
    roadblock: null,
    bustedProgress: 0, // 0..100
    isBusted: false,
    confusionTimer: 0, // seconds remaining after a blind-spot vehicle swap
    lastSwapMessage: null,
  };
}

function resolveCircleAabb(x, z, vx, vz, radius, obstacles) {
  let nxPos = Math.max(
    WORLD_BOUNDS.minX + radius,
    Math.min(WORLD_BOUNDS.maxX - radius, x),
  );
  let nzPos = Math.max(
    WORLD_BOUNDS.minZ + radius,
    Math.min(WORLD_BOUNDS.maxZ - radius, z),
  );
  let nextVx = vx;
  let nextVz = vz;

  for (const box of obstacles) {
    const halfW = box.w / 2;
    const halfD = box.d / 2;
    const closestX = Math.max(box.x - halfW, Math.min(nxPos, box.x + halfW));
    const closestZ = Math.max(box.z - halfD, Math.min(nzPos, box.z + halfD));
    const dx = nxPos - closestX;
    const dz = nzPos - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      let rx = 1;
      let rz = 0;
      let pen = radius;
      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        rx = dx / dist;
        rz = dz / dist;
        pen = radius - dist;
      }
      nxPos += rx * pen;
      nzPos += rz * pen;

      const vn = nextVx * rx + nextVz * rz;
      if (vn < 0) {
        nextVx -= 1.2 * vn * rx;
        nextVz -= 1.2 * vn * rz;
      }
    }
  }

  return { x: nxPos, z: nzPos, vx: nextVx, vz: nextVz };
}

/**
 * Predictively places a roadblock ahead of high-speed suspects on major intersections
 * when AI Dispatch escalates to highway intercept or helicopter blockade.
 */
export function computePredictiveRoadblock(carState, heatStars = 1) {
  if (heatStars < 2 || carState.speedKmh < 85) {
    return null;
  }

  const leadX = carState.x + carState.vx * 2.2;
  const leadZ = carState.z + carState.vz * 2.2;
  const clampedX = Math.max(-140, Math.min(140, Math.round(leadX / 42) * 42));
  const clampedZ = Math.max(-140, Math.min(140, Math.round(leadZ / 42) * 42));

  if (Math.hypot(clampedX - carState.x, clampedZ - carState.z) < 28) {
    return null;
  }

  const horizontal = Math.abs(carState.vz) >= Math.abs(carState.vx);
  return {
    x: clampedX,
    z: clampedZ,
    yaw: horizontal ? 0 : Math.PI / 2,
    breached: false,
  };
}

/**
 * Finds the nearest stashed getaway swap vehicle within interaction range.
 */
export function findNearbySwapSpot(carState, currentVehicleId) {
  let closest = null;
  let closestDist = Infinity;

  for (const spot of SWAP_SPOTS) {
    const dist = Math.hypot(carState.x - spot.x, carState.z - spot.z);
    if (dist <= SWAP_INTERACT_RADIUS && dist < closestDist) {
      closest = spot;
      closestDist = dist;
    }
  }

  if (!closest) return null;

  let targetVehicleId = closest.vehicleId;
  if (targetVehicleId === currentVehicleId) {
    const currentIndex = VEHICLE_CLASSES.findIndex(
      (v) => v.id === currentVehicleId,
    );
    targetVehicleId =
      VEHICLE_CLASSES[(currentIndex + 1) % VEHICLE_CLASSES.length].id;
  }
  const targetVehicle =
    VEHICLE_CLASSES.find((v) => v.id === targetVehicleId) ?? VEHICLE_CLASSES[0];

  return {
    ...closest,
    distance: Math.round(closestDist * 10) / 10,
    targetVehicle,
  };
}

/**
 * Executes a blind-spot vehicle swap: switches car class, drops 1 Heat Star (min 1 in heist),
 * clears busted meter, and forces a 7-second police confusion window.
 */
export function executeVehicleSwap(policeState, carState, missionState) {
  const nearby = findNearbySwapSpot(carState, carState.vehicleId);
  if (!nearby) {
    return { swapped: false, policeState, carState, missionState };
  }

  const nextCarState = {
    ...carState,
    vehicleId: nearby.targetVehicle.id,
    nitro: Math.min(100, Math.max(carState.nitro, 75)),
  };

  const nextHeat =
    missionState?.runKind === "heist"
      ? Math.max(1, (missionState.heatStars || 1) - 1)
      : Math.max(0, (missionState?.heatStars || 0) - 1);

  const nextMissionState = missionState
    ? {
        ...missionState,
        heatStars: nextHeat,
        lastEventMessage: `Swapped to ${nearby.targetVehicle.colorLabel} ${nearby.targetVehicle.name} — police radar confused!`,
      }
    : missionState;

  const nextPoliceState = {
    ...policeState,
    bustedProgress: 0,
    roadblock: null,
    confusionTimer: 7.0,
    lastSwapMessage: `Blind-spot swap at ${nearby.label}!`,
  };

  return {
    swapped: true,
    swapSpot: nearby,
    policeState: nextPoliceState,
    carState: nextCarState,
    missionState: nextMissionState,
  };
}

/**
 * Steps all active AI Police Cruisers, predictive roadblocks, cruiser-player collisions,
 * and busted buildup. Pure & deterministic for unit testing.
 */
export function stepPoliceSystem(
  policeState,
  carState,
  heatStars = 1,
  dt = 1 / 60,
  obstacles = CITY_BLOCKS,
) {
  const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
  const desiredCount = getDesiredPoliceCount(heatStars);
  let units = [...policeState.units];

  while (units.length < desiredCount) {
    const idx = units.length;
    const spawnAnchor = POLICE_SPAWN_RING[idx % POLICE_SPAWN_RING.length];
    const spawnX = carState.x > 0 ? -155 : 155;
    const spawnZ = idx % 2 === 0 ? -155 : 155;
    units.push({
      id: `unit_${idx + 1}`,
      x: Math.abs(spawnX - carState.x) > 40 ? spawnX : spawnAnchor.x,
      z: Math.abs(spawnZ - carState.z) > 40 ? spawnZ : spawnAnchor.z,
      vx: 0,
      vz: 0,
      yaw: 0,
      speedMs: 0,
      role: idx === 0 ? "INTERCEPTOR" : "PURSUIT",
    });
  }
  if (units.length > desiredCount) {
    units = units.slice(0, desiredCount);
  }

  const confusionTimer = Math.max(
    0,
    (policeState.confusionTimer || 0) - clampedDt,
  );
  const isConfused = confusionTimer > 0;
  let closestUnitDist = Infinity;
  let playerImpact = carState.impactIntensity || 0;
  let nextCarVx = carState.vx;
  let nextCarVz = carState.vz;
  let nextCarX = carState.x;
  let nextCarZ = carState.z;

  const updatedUnits = units.map((unit, idx) => {
    const leadSec = isConfused ? 0 : unit.role === "INTERCEPTOR" ? 1.15 : 0.35;
    const targetX = isConfused
      ? idx % 2 === 0
        ? -140
        : 140
      : carState.x + carState.vx * leadSec;
    const targetZ = isConfused
      ? idx % 2 === 0
        ? 140
        : -140
      : carState.z + carState.vz * leadSec;

    const dx = targetX - unit.x;
    const dz = targetZ - unit.z;
    const distToTarget = Math.max(0.001, Math.hypot(dx, dz));
    const dirX = dx / distToTarget;
    const dirZ = dz / distToTarget;

    // Slow smoothly into boxing position once pinning a slow suspect
    const pinningRange =
      !isConfused && distToTarget < 5.2 && carState.speedKmh < 24;
    const maxSpeed = isConfused
      ? 20
      : pinningRange
        ? 4
        : 25 + heatStars * 3.1 + (unit.role === "INTERCEPTOR" ? 3 : 0);
    const accel = 26 + heatStars * 2.5;

    let vx = pinningRange
      ? unit.vx * Math.max(0, 1 - 6 * clampedDt)
      : unit.vx + dirX * accel * clampedDt;
    let vz = pinningRange
      ? unit.vz * Math.max(0, 1 - 6 * clampedDt)
      : unit.vz + dirZ * accel * clampedDt;

    const curSpeed = Math.hypot(vx, vz);
    if (curSpeed > maxSpeed) {
      vx = (vx / curSpeed) * maxSpeed;
      vz = (vz / curSpeed) * maxSpeed;
    }

    let nextX = unit.x + vx * clampedDt;
    let nextZ = unit.z + vz * clampedDt;

    const resolved = resolveCircleAabb(nextX, nextZ, vx, vz, 1.95, obstacles);
    nextX = resolved.x;
    nextZ = resolved.z;
    vx = resolved.vx;
    vz = resolved.vz;

    const pdx = nextCarX - nextX;
    const pdz = nextCarZ - nextZ;
    const pDist = Math.hypot(pdx, pdz);
    if (pDist < closestUnitDist) {
      closestUnitDist = pDist;
    }

    const combinedRadius = 3.7;
    if (pDist < combinedRadius && pDist > 0.001) {
      const nx = pdx / pDist;
      const nz = pdz / pDist;
      const overlap = combinedRadius - pDist;
      nextCarX += nx * overlap * 0.55;
      nextCarZ += nz * overlap * 0.55;
      nextX -= nx * overlap * 0.45;
      nextZ -= nz * overlap * 0.45;

      nextCarVx += nx * 5.0;
      nextCarVz += nz * 5.0;
      vx -= nx * 3.5;
      vz -= nz * 3.5;
      playerImpact = Math.max(playerImpact, 0.6);
    }

    const yaw = Math.hypot(vx, vz) > 0.5 ? Math.atan2(-vx, -vz) : unit.yaw;
    return {
      ...unit,
      x: nextX,
      z: nextZ,
      vx,
      vz,
      yaw,
      speedMs: Math.hypot(vx, vz),
    };
  });

  // Predictive Roadblock management
  let roadblock = policeState.roadblock;
  if (!isConfused && heatStars >= 2) {
    if (
      !roadblock ||
      roadblock.breached ||
      Math.hypot(roadblock.x - nextCarX, roadblock.z - nextCarZ) > 135
    ) {
      const candidate = computePredictiveRoadblock(carState, heatStars);
      if (candidate) {
        roadblock = candidate;
      }
    }
    if (roadblock && !roadblock.breached) {
      const rbDist = Math.hypot(nextCarX - roadblock.x, nextCarZ - roadblock.z);
      if (rbDist < 4.5) {
        roadblock = { ...roadblock, breached: true };
        const slowFactor =
          carState.vehicleId === "v8_interceptor" ? 0.78 : 0.48;
        nextCarVx *= slowFactor;
        nextCarVz *= slowFactor;
        playerImpact = Math.max(playerImpact, 0.85);
      }
    }
  } else if (heatStars < 2) {
    roadblock = null;
  }

  // Busted progression when boxed in at low speed by nearby police
  let bustedProgress = policeState.bustedProgress || 0;
  if (
    !isConfused &&
    updatedUnits.length > 0 &&
    closestUnitDist <= BUSTED_RADIUS &&
    carState.speedKmh < 24
  ) {
    bustedProgress = Math.min(
      100,
      bustedProgress + (100 / BUSTED_THRESHOLD_SEC) * clampedDt,
    );
  } else {
    bustedProgress = Math.max(0, bustedProgress - 28 * clampedDt);
  }

  return {
    policeState: {
      ...policeState,
      units: updatedUnits,
      roadblock,
      bustedProgress,
      isBusted: bustedProgress >= 100,
      confusionTimer,
    },
    carPatch: {
      x: nextCarX,
      z: nextCarZ,
      vx: nextCarVx,
      vz: nextCarVz,
      impactIntensity: playerImpact,
    },
    closestUnitDist: Number.isFinite(closestUnitDist)
      ? Math.round(closestUnitDist)
      : 999,
  };
}
