export const DISTRICTS = [
  {
    id: "neon_strip",
    name: "Neon Strip",
    accent: "#22d3ee",
    tagline: "High-speed coastal avenues & arcade drift boulevards",
    hazardLevel: "High Patrol",
  },
  {
    id: "harbor_docks",
    name: "Harbor Docks",
    accent: "#f59e0b",
    tagline: "Shipping-container chicanes, cranes & jump ramps",
    hazardLevel: "Tight Chicanes",
  },
  {
    id: "palm_causeway",
    name: "Palm Causeway",
    accent: "#f43f5e",
    tagline: "Over-water bridges & high-heat interception lanes",
    hazardLevel: "Choke Point",
  },
  {
    id: "backlot_alleys",
    name: "Backlot Alleys",
    accent: "#a855f7",
    tagline: "Tight blind spots & underground vehicle swap garages",
    hazardLevel: "Blind-Spot Cover",
  },
];

export const VEHICLE_CLASSES = [
  {
    id: "neon_coupe",
    name: "Solara Neon Coupe",
    colorLabel: "Teal",
    accent: "#22d3ee",
    topSpeed: 94,
    driftGrip: 92,
    durability: 65,
    perk: "Razor-sharp alley drift & instant nitro recovery",
  },
  {
    id: "v8_interceptor",
    name: "V8 Muscle Interceptor",
    colorLabel: "Crimson",
    accent: "#f43f5e",
    topSpeed: 88,
    driftGrip: 78,
    durability: 95,
    perk: "Bashes through police barricades with minimal speed loss",
  },
  {
    id: "harbor_utility",
    name: "Harbor Cargo Van",
    colorLabel: "Amber",
    accent: "#f59e0b",
    topSpeed: 76,
    driftGrip: 68,
    durability: 90,
    perk: "Low-profile thermal signature delays initial dispatch lock",
  },
];

export const HEIST_CONTRACTS = [
  {
    id: "neon_courier",
    title: "Neon Courier",
    targetDistrict: "neon_strip",
    basePayout: 24000,
    durationLabel: "3–4 min",
    difficulty: "STANDARD",
    summary:
      "Deliver 3 encrypted drops across Neon Strip under sweeping patrol grids before lockdown.",
    aiHook: "Dispatch tracks lane speed & predicts upcoming boulevard turns.",
  },
  {
    id: "armored_van_hijack",
    title: "Armored Van Hijack",
    targetDistrict: "palm_causeway",
    basePayout: 42000,
    durationLabel: "4–5 min",
    difficulty: "HIGH RISK",
    summary:
      "Intercept a moving syndicate convoy on Palm Causeway and shake a 3-star pursuit.",
    aiHook: "Interceptors coordinate pincer traps across bridge exits.",
  },
  {
    id: "dockside_blackout",
    title: "Dockside Blackout",
    targetDistrict: "harbor_docks",
    basePayout: 35000,
    durationLabel: "4–6 min",
    difficulty: "TACTICAL",
    summary:
      "Sabotage 3 coastal radar relays at Harbor Docks to blind dispatch and extract via Backlot Alleys.",
    aiHook: "Each sabotaged relay scrambles AI police prediction range.",
  },
];

export const HEIST_APPROACHES = [
  {
    id: "stealth",
    label: "Stealth Route",
    lootMultiplier: 1.15,
    initialHeat: 1,
    fixerNote: "Backlot alleys unlocked. Keep sirens silent past Pier 2.",
    dispatchNote: "Patrols start on low-alert perimeter sweep.",
  },
  {
    id: "brute",
    label: "Brute Convoy Intercept",
    lootMultiplier: 1.4,
    initialHeat: 2,
    fixerNote:
      "Heavy barrier punch enabled. Expect rapid roadblocks on Neon Strip.",
    dispatchNote: "Immediate 2-Star response with highway interceptors.",
  },
  {
    id: "decoy",
    label: "Decoy Hack",
    lootMultiplier: 1.25,
    initialHeat: 1,
    fixerNote: "Spoofing coastal dispatch relays to delay interceptors by 20s.",
    dispatchNote: "Police radio pings decoy sector at launch.",
  },
];

export const CONTROLS_GUIDE = [
  { keys: "W A S D / Arrows", action: "Accelerate, Reverse & Steer" },
  { keys: "Space", action: "Handbrake Drift" },
  { keys: "Shift", action: "Nitro Boost" },
  { keys: "E", action: "Enter / Exit / Swap Vehicle" },
  { keys: "R", action: "Cycle Pirate Synthwave Radio" },
  { keys: "Esc", action: "Pause / Tactical Drawer" },
];
