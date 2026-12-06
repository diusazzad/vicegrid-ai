<div align="center">

# 🌴 ViceGrid AI: Heatwave

### Adaptive 3D Open-District AI Heist & Getaway Sandbox in Your Browser

**Starfield Labs (formerly LabLab AI) — Ultimate AI Game Hackathon**  
_Build Window: Nov 30, 2026 – Jan 31, 2027 · Zero-Paywall Browser Build (`Three.js` + `Web Audio` + `In-Game AI`)_

</div>

---

> **Original IP & Copyright Notice:** _ViceGrid AI: Heatwave_ is inspired by the neon-soaked coastal vibe of classic open-world crime sandboxes, built with **100% original characters, city geometry, vehicles, dialogue, code, and synthesized audio**. Zero GTA or third-party copyrighted assets are used.

---

## 🎯 Project Concept & Hook ("One More Run at 2 A.M.")

Wait 13 years for a mega-budget studio? Or drop into a **living neon coastal district** right in your browser where **the city's police force, radio DJ, and heist fixer actually think and adapt to how you drive and play?**

In **ViceGrid AI: Heatwave**, you play as a freelance courier-turned-syndicate wheelman in **Solara Bay**—a multi-district coastal city spanning Neon Strip, Cargo Docks, Palm Causeway, and Industrial Alleyways.

Every 3–6 minute heist run puts you through a tight, replayable risk-reward loop:

1. **Plan with Your AI Fixer (30s):** Negotiate with an AI Fixer (_"Mireya"_) or pick your approach (Stealth Route, Brute Convoy Intercept, or Decoy Hack) to dynamically shape guard patrols, loot multipliers, and police response time.
2. **Execute & Break Line-of-Sight:** Steal/drive arcade-tuned vehicles through destructible street props, narrow alley shortcuts, ramps, and coastal bridges.
3. **Outsmart Adaptive AI Dispatch:** Instead of dumb rubber-band cops, an **AI Tactical Dispatcher** observes your habits (e.g., _speeding on highways_, _cutting alleys_, _driving a red coupe_) and calls out live roadblocks, pincer traps, and helicopter spotlights over **live synthesized police radio**.
4. **Cool Down & Cash In:** Swap cars in blind spots, dip into underground garages to drop your **Heat Level**, reach a Safehouse before lockdown, and unlock faster rigs + district contracts.

---

## 🧠 How AI Powers Both Gameplay & Pipeline

### 1. Live In-Game AI Systems (Free for Judges, Zero Paywall)

- **Adaptive AI Police Dispatch (`Tactical Heat Engine`):** Tracks player velocity vectors, district transitions, and getaway patterns to place predictive barricades and stream real-time tactical radio callouts (_"Suspect cutting South Docks alleys in a teal coupe — seal Pier 4!"_).
- **Dynamic AI Fixer & Rival Crew Comms:** Natural-language or quick-tactic mission briefings with an AI Fixer who remembers failed/clean runs, offers side-gambits, and reacts mid-chase via HUD comms.
- **Reactive AI Pirate Radio DJ + Web Audio Synthwave:** Procedural Web Audio synthwave soundtrack + basslines layered with an AI Radio Host who roasts your crashes, hypes clean drifts, and warns about Heat spikes.
- **Offline Deterministic Fallback (`Zero API-Key Requirement`):** Live LLM enhancements (`WebLLM` / server-capped `Gemini` or `OpenRouter`) seamlessly fall back to a local smart tactical/dialogue engine so **judges play 100% free with zero rate-limit crashes or paid keys**.

### 2. AI Production Pipeline ("Fast Lane" Web Architecture)

- **3D Engine & Arcade Physics:** `Three.js` (instanced city blocks, neon bloom, dynamic headlights/sirens, day-to-sunset lighting) + custom responsive arcade vehicle drift/collision physics inside `React 18 + Vite`.
- **Procedural Audio & Voice:** Native `Web Audio API` (engine RPM synthesis, tire screech, sirens, synthwave tracks) + `Kokoro` / `Qwen3-TTS` / Web Speech fallback for pre-baked and reactive voice lines.
- **Automated AI Playtesting:** `Playwright MCP` & seeded headless bot runs verifying collision stability, FPS bounds, and full mission completion loops.

---

## 🗺️ Planned Game Features (MVP -> Full Vertical Slice)

- [ ] **Solara Bay 3D Open District (`Three.js`):** 4 distinct zones (Neon Boulevard, Harbor Docks, Highway Loop, Alley Grid) with minimap, GPS waypoints, traffic NPCs, and jump ramps.
- [ ] **Arcade Driving & On-Foot Mechanics:** Smooth WASD/Arrow + Spacebar handbrake drift physics, vehicle entry/exit/swap, boost nitro, and camera shake/FOV speed scaling.
- [ ] **3 Replayable Heist Contracts:**
  - _Neon Courier:_ Timed multi-drop run under rising patrol sweeps.
  - _Armored Van Hijack:_ Intercept moving convoy & shake 3-star pursuit.
  - _Dockside Blackout:_ Disable coastal relays to blind police radar & escape via causeway.
- [ ] **AI Dispatch, Radio & Fixer HUD:** Live police scanner feed, 1–5 Star adaptive Heat escalation, interactive Fixer briefing modal, and Web Audio radio toggle.
- [ ] **Playwright Test Harness + Cloud Web Deployment:** Instant playable URL for judges + automated smoke tests.

---

## 🤖 AI Tools, Models & Provenance Log _(Mandatory Hackathon Rule)_

> Every AI tool, model, license/plan, and asset origin used in building _ViceGrid AI: Heatwave_ will be logged transparently below:

| Category            | Tool / Model                                                    | Plan / License         | Date     | Role in Project                                             |
| ------------------- | --------------------------------------------------------------- | ---------------------- | -------- | ----------------------------------------------------------- |
| Code & Architecture | Google Antigravity / Coding Agent                               | Dev Workspace          | Dec 2026 | Game architecture, Three.js systems, physics, HUD & tests   |
| Game Engine         | Three.js + React 18 + Vite                                      | MIT Open Source        | Dec 2026 | 3D rendering, lighting, camera, HUD & browser build         |
| In-Game AI          | Local Tactical FSM + WebLLM / Gemini (Server-Capped + Fallback) | Apache-2.0 / Free Tier | Dec 2026 | Adaptive police dispatch, Fixer dialogue & radio host       |
| Voice & Music       | Web Audio API + Kokoro-82M (planned)                            | Native / Apache-2.0    | Dec 2026 | Procedural engine/siren/synthwave audio & radio voice lines |
| Testing             | Playwright + Node `node:test`                                   | Apache-2.0             | Dec 2026 | Automated browser gameplay & API/state verification         |

---

## 📋 Hackathon Submission Checklist (`Deadline: Jan 31, 2027`)

- [x] **Public GitHub Repo Initialized** with clear concept, AI disclosure template & secret protection (`.gitignore`)
- [ ] **Playable Web Build** (live browser URL, 100% free & zero API keys required for judges)
- [ ] **Demo Video (`<= 5 min`):** Action trailer + behind-the-scenes AI architecture walkthrough
- [ ] **PDF Pitch Deck & Clean Controls Guide**
- [x] **Phase 0 Scaffold (`React 18 + Vite + Three.js + Tailwind + CI`)**
- [ ] **Design Doc Synced:** See [DESIGN_DOC.md](DESIGN_DOC.md)

## 🛠️ Local Setup

```bash
cp .env.example .env
# Optional: add GEMINI_API_KEY / OPENROUTER_API_KEY (game runs 100% free with local fallback if omitted)

npm install
npm test
npm run dev
```

To create a production bundle:

```bash
npm run build
```

## 🔗 Event Reference

- [Ultimate AI Game Hackathon — Starfield Labs](https://starfieldlabs.ai/ai-hackathons/ultimate-ai-game-hackathon)
