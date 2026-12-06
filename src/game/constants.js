export const DISTRICTS = [
  {
    id: 'neon_strip',
    name: 'Neon Strip',
    accent: '#22d3ee',
    tagline: 'High-speed coastal avenues & arcade drift boulevards',
  },
  {
    id: 'harbor_docks',
    name: 'Harbor Docks',
    accent: '#f59e0b',
    tagline: 'Shipping-container chicanes, cranes & jump ramps',
  },
  {
    id: 'palm_causeway',
    name: 'Palm Causeway',
    accent: '#f43f5e',
    tagline: 'Over-water bridges & high-heat interception lanes',
  },
  {
    id: 'backlot_alleys',
    name: 'Backlot Alleys',
    accent: '#a855f7',
    tagline: 'Tight blind spots & underground vehicle swap garages',
  },
];

export const VEHICLE_CLASSES = [
  {
    id: 'neon_coupe',
    name: 'Solara Neon Coupe',
    colorLabel: 'Teal',
    topSpeed: 94,
    driftGrip: 0.92,
    durability: 65,
  },
  {
    id: 'v8_interceptor',
    name: 'V8 Muscle Interceptor',
    colorLabel: 'Crimson',
    topSpeed: 88,
    driftGrip: 0.78,
    durability: 95,
  },
  {
    id: 'harbor_utility',
    name: 'Harbor Cargo Van',
    colorLabel: 'Amber',
    topSpeed: 76,
    driftGrip: 0.68,
    durability: 90,
  },
];

export const HEIST_APPROACHES = [
  {
    id: 'stealth',
    label: 'Stealth Route',
    lootMultiplier: 1.15,
    initialHeat: 1,
    fixerNote: 'Backlot alleys unlocked. Keep sirens silent past Pier 2.',
  },
  {
    id: 'brute',
    label: 'Brute Convoy Intercept',
    lootMultiplier: 1.4,
    initialHeat: 2,
    fixerNote: 'Heavy barrier punch enabled. Expect rapid roadblocks on Neon Strip.',
  },
  {
    id: 'decoy',
    label: 'Decoy Hack',
    lootMultiplier: 1.25,
    initialHeat: 1,
    fixerNote: 'Spoofing coastal dispatch relays to delay interceptors by 20s.',
  },
];

export const CONTROLS_GUIDE = [
  { keys: 'W A S D / Arrows', action: 'Accelerate, Reverse & Steer' },
  { keys: 'Space', action: 'Handbrake Drift' },
  { keys: 'Shift', action: 'Nitro Boost' },
  { keys: 'E', action: 'Enter / Exit / Swap Vehicle' },
  { keys: 'R', action: 'Cycle Pirate Synthwave Radio' },
];
