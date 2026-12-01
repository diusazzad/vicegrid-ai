# Game Design Document — ViceGrid AI: Heatwave

- **Title:** ViceGrid AI: Heatwave
- **Genre & Vibe:** Stylized 3D Open-District AI Heist & Getaway Sandbox (Neon Coastal Vice aesthetic, 100% original IP)
- **Target Engine:** `Three.js` + `React 18` + `Vite` + `Tailwind CSS` + `Web Audio API` (100% browser-playable)
- **Crew:** Solo / up to 6 builders

---

## 1. High-Concept Pitch ("Why It's Fun in 15 Seconds")

Drop straight into neon-lit **Solara Bay** with arcade drift physics, reactive pirate synthwave radio, and an **AI Police Dispatcher** that adapts roadblocks and radio callouts to your real-time driving patterns. Every 4-minute heist feels like a dynamic cat-and-mouse movie chase where swapping cars, cutting alleys, and fooling AI dispatch creates constant _"one more run"_ tension.

## 2. Core Gameplay Loop & Side Quests

- **World Design (`Solara Bay`):** 4 interconnected districts — _Neon Strip_ (high-speed avenues & glow), _Harbor Docks_ (tight shipping-container chicanes), _Palm Causeway_ (coastal bridges & jumps), and _Backlot Alleys_ (blind-spot vehicle swaps).
- **Game Mechanics:** Arcade vehicle drift, nitro boost, destructible cones/barriers, on-foot vehicle hijack/swap, 1–5 Star Heat Meter, and safehouse extraction.
- **Controls & Camera:** Smooth `WASD` / Arrow driving, `Space` handbrake drift, `E` enter/exit/swap car, `Shift` nitro, `R` radio station cycle, dynamic speed-reactive chase cam.
- **Characters & Live NPCs:**
  - _Mireya (AI Fixer):_ Dynamic mission planner & live earpiece hints.
  - _AI Police Tactical Dispatch:_ Predictive intercept units, roadblocks, and live radio chatter reacting to vehicle type/district.
  - _Traffic & Pedestrian NPCs:_ Reactive lane avoidance and scatter behavior.

## 3. AI Pipeline vs. Runtime AI Architecture

- **Pre-Baked & Procedural Assets:** 3D low-poly instanced meshes, procedural neon textures, Web Audio synthwave + SFX engine (zero large external asset dependencies, fast load).
- **Runtime AI With Zero-Paywall Guarantee:** Primary tactical heuristics + dialogue templates execute deterministically on client/server with optional server-capped LLM enrichment (`Gemini` / `OpenRouter` or `WebLLM`), guaranteeing judges never encounter broken paywalls or exhausted API keys.

## 4. Technical Milestones (`Dec 2026 – Jan 2027`)

- [ ] **Milestone 1 (Week 1–2):** `Three.js` Solara Bay district prototype + crisp arcade car physics & chase camera
- [ ] **Milestone 2 (Week 3–4):** AI Police Tactical Heat Engine + AI Fixer briefing + Web Audio synthwave & siren mixer
- [ ] **Milestone 3 (Week 5–6):** 3 replayable Heist Contracts, car swap blind spots, destructibles & HUD polish
- [ ] **Milestone 4 (Week 7–8):** Playwright automated gameplay checks, free live Render/Vercel deploy, 5-min trailer + PDF deck
