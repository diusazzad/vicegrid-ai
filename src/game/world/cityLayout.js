import { DISTRICTS } from '../constants.js';

export const WORLD_BOUNDS = {
  minX: -176,
  maxX: 176,
  minZ: -176,
  maxZ: 176,
};

/**
 * Resolves which of Solara Bay's 4 districts contains (x, z).
 * Quadrants meet along the main Neon Boulevard (x=0) and Coastal Crossway (z=0).
 */
export function getDistrictAt(x, z) {
  if (x < 0 && z <= 0) return DISTRICTS[0]; // neon_strip (NW)
  if (x < 0 && z > 0) return DISTRICTS[1]; // harbor_docks (SW)
  if (x >= 0 && z <= 0) return DISTRICTS[2]; // palm_causeway (NE)
  return DISTRICTS[3]; // backlot_alleys (SE)
}

/**
 * Clean road spawn coordinates per district so vehicles always start on open asphalt.
 */
export function getSpawnPoint(districtId = 'neon_strip') {
  switch (districtId) {
    case 'harbor_docks':
      return { x: -84, z: 84, yaw: Math.PI };
    case 'palm_causeway':
      return { x: 84, z: -84, yaw: 0 };
    case 'backlot_alleys':
      return { x: 84, z: 84, yaw: Math.PI / 2 };
    case 'neon_strip':
    default:
      return { x: -84, z: -84, yaw: 0 };
  }
}

/**
 * Deterministic building & obstacle blocks arranged into drivable city blocks
 * leaving main axes (x=0, z=0) and secondary avenues (|x|=84, |z|=84) completely open.
 */
function generateCityBlocks() {
  const blocks = [];
  const blockCenters = [-132, -44, 44, 132];

  for (const cx of blockCenters) {
    for (const cz of blockCenters) {
      const district = getDistrictAt(cx, cz);
      const seed = Math.abs(cx * 31 + cz * 17);

      if (district.id === 'neon_strip') {
        blocks.push({
          x: cx - 10,
          z: cz - 10,
          w: 18,
          d: 18,
          h: 18 + (seed % 22),
          districtId: district.id,
          colorHex: seed % 2 === 0 ? 0x22d3ee : 0xf43f5e,
          kind: 'tower',
        });
        blocks.push({
          x: cx + 11,
          z: cz + 10,
          w: 16,
          d: 16,
          h: 12 + (seed % 16),
          districtId: district.id,
          colorHex: 0xa855f7,
          kind: 'tower',
        });
      } else if (district.id === 'harbor_docks') {
        blocks.push({
          x: cx - 8,
          z: cz,
          w: 12,
          d: 28,
          h: 5 + (seed % 4),
          districtId: district.id,
          colorHex: 0xf59e0b,
          kind: 'container',
        });
        blocks.push({
          x: cx + 11,
          z: cz + 6,
          w: 10,
          d: 20,
          h: 6 + (seed % 5),
          districtId: district.id,
          colorHex: 0x38bdf8,
          kind: 'container',
        });
      } else if (district.id === 'palm_causeway') {
        blocks.push({
          x: cx,
          z: cz - 12,
          w: 14,
          d: 14,
          h: 10 + (seed % 14),
          districtId: district.id,
          colorHex: 0xf43f5e,
          kind: 'plaza',
        });
        blocks.push({
          x: cx + 12,
          z: cz + 12,
          w: 8,
          d: 8,
          h: 14,
          districtId: district.id,
          colorHex: 0x22d3ee,
          kind: 'pylon',
        });
      } else {
        blocks.push({
          x: cx - 11,
          z: cz - 9,
          w: 15,
          d: 14,
          h: 8 + (seed % 7),
          districtId: district.id,
          colorHex: 0xa855f7,
          kind: 'warehouse',
        });
        blocks.push({
          x: cx + 11,
          z: cz + 9,
          w: 15,
          d: 14,
          h: 7 + (seed % 9),
          districtId: district.id,
          colorHex: 0x6366f1,
          kind: 'warehouse',
        });
      }
    }
  }

  return blocks;
}

export const CITY_BLOCKS = generateCityBlocks();

/**
 * Destructible neon traffic cones & safety barriers placed cleanly along open avenues.
 */
function generateStreetProps() {
  const spots = [
    { x: -4, z: -48, kind: 'cone' },
    { x: 4, z: -48, kind: 'cone' },
    { x: -4, z: -120, kind: 'barrier' },
    { x: 4, z: 48, kind: 'cone' },
    { x: -4, z: 48, kind: 'cone' },
    { x: 0, z: 124, kind: 'barrier' },
    { x: -48, z: -4, kind: 'cone' },
    { x: -48, z: 4, kind: 'cone' },
    { x: -120, z: 0, kind: 'barrier' },
    { x: 48, z: -4, kind: 'cone' },
    { x: 48, z: 4, kind: 'cone' },
    { x: 120, z: 0, kind: 'barrier' },
    { x: -84, z: -44, kind: 'cone' },
    { x: -84, z: 44, kind: 'cone' },
    { x: 84, z: -44, kind: 'cone' },
    { x: 84, z: 44, kind: 'cone' },
    { x: -44, z: -84, kind: 'barrier' },
    { x: 44, z: 84, kind: 'barrier' },
  ];

  return spots.map((spot, idx) => ({
    id: `prop_${idx}`,
    x: spot.x,
    z: spot.z,
    kind: spot.kind,
    colorHex: spot.kind === 'barrier' ? 0xf43f5e : 0xf59e0b,
  }));
}

export const STREET_PROPS = generateStreetProps();

/**
 * Stashed blind-spot getaway cars placed clear of city blocks across the 4 districts.
 * Driving near a swap spot and pressing [E] swaps vehicle class and confuses police dispatch.
 */
export const SWAP_SPOTS = [
  {
    id: 'swap_backlot',
    districtId: 'backlot_alleys',
    label: 'Backlot Blind-Spot Garage',
    vehicleId: 'v8_interceptor',
    x: 84,
    z: 128,
    yaw: Math.PI / 2,
  },
  {
    id: 'swap_docks',
    districtId: 'harbor_docks',
    label: 'Pier 4 Freight Stash',
    vehicleId: 'harbor_utility',
    x: -128,
    z: 84,
    yaw: 0,
  },
  {
    id: 'swap_neon',
    districtId: 'neon_strip',
    label: 'Midtown Neon Underpass',
    vehicleId: 'neon_coupe',
    x: -84,
    z: -128,
    yaw: Math.PI,
  },
  {
    id: 'swap_causeway',
    districtId: 'palm_causeway',
    label: 'Causeway Service Bay',
    vehicleId: 'v8_interceptor',
    x: 128,
    z: -84,
    yaw: -Math.PI / 2,
  },
];
