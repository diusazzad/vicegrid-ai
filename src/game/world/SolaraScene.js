import * as THREE from "three";
import {
  CITY_BLOCKS,
  STREET_PROPS,
  SWAP_SPOTS,
  WORLD_BOUNDS,
  getDistrictAt,
} from "./cityLayout.js";
import {
  createInitialCarState,
  getVehicleSpec,
  stepCarPhysics,
} from "../physics/carPhysics.js";
import { evaluateDispatchState } from "../ai/tacticalEngine.js";
import {
  createInitialPoliceSystem,
  executeVehicleSwap,
  findNearbySwapSpot,
  stepPoliceSystem,
} from "../ai/policeManager.js";
import {
  calculateRunScorecard,
  createInitialMissionState,
  getActiveWaypoint,
  stepMissionProgress,
} from "../missions/missionEngine.js";

function createPlayerCarMesh(accentHex = "#22d3ee") {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    roughness: 0.25,
    metalness: 0.72,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.14,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f19,
    roughness: 0.5,
    metalness: 0.4,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.28,
    roughness: 0.15,
    metalness: 0.85,
  });

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.58, 4.35),
    bodyMat,
  );
  chassis.position.set(0, 0.52, 0);
  group.add(chassis);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.48, 2.05),
    glassMat,
  );
  cabin.position.set(0, 0.96, 0.22);
  group.add(cabin);

  const underglowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.5,
  });
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 4.5),
    underglowMat,
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.set(0, 0.04, 0);
  group.add(underglow);

  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const hlLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.08),
    headlightMat,
  );
  hlLeft.position.set(-0.66, 0.55, -2.18);
  const hlRight = hlLeft.clone();
  hlRight.position.x = 0.66;
  group.add(hlLeft, hlRight);

  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xbe123c });
  const tlLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.16, 0.08),
    taillightMat,
  );
  tlLeft.position.set(-0.62, 0.58, 2.18);
  const tlRight = tlLeft.clone();
  tlRight.position.x = 0.62;
  group.add(tlLeft, tlRight);

  const nitroMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0,
  });
  const flameLeft = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.9, 8),
    nitroMat,
  );
  flameLeft.rotation.x = Math.PI / 2;
  flameLeft.position.set(-0.46, 0.34, 2.62);
  const flameRight = flameLeft.clone();
  flameRight.position.x = 0.46;
  group.add(flameLeft, flameRight);

  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelOffsets = [
    [-1.02, 0.36, -1.32],
    [1.02, 0.36, -1.32],
    [-1.02, 0.36, 1.32],
    [1.02, 0.36, 1.32],
  ];
  const wheels = wheelOffsets.map(([wx, wy, wz]) => {
    const mesh = new THREE.Mesh(wheelGeo, darkTrimMat);
    mesh.position.set(wx, wy, wz);
    group.add(mesh);
    return mesh;
  });

  return {
    group,
    bodyMat,
    underglowMat,
    taillightMat,
    nitroMat,
    wheels,
  };
}

function createPoliceCruiserMesh() {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.75,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.4,
  });

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.62, 4.45),
    bodyMat,
  );
  chassis.position.set(0, 0.52, 0);
  group.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.48, 2.1), doorMat);
  cabin.position.set(0, 0.96, 0.12);
  group.add(cabin);

  // Flashing Red/Blue Roof Lightbar
  const redLightMat = new THREE.MeshBasicMaterial({ color: 0xff2e63 });
  const blueLightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const redBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.18, 0.32),
    redLightMat,
  );
  redBar.position.set(-0.36, 1.28, 0.12);
  const blueBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.18, 0.32),
    blueLightMat,
  );
  blueBar.position.set(0.36, 1.28, 0.12);
  group.add(redBar, blueBar);

  const sirenGlow = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.32,
  });
  const floorHalo = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.8, 20),
    sirenGlow,
  );
  floorHalo.rotation.x = -Math.PI / 2;
  floorHalo.position.y = 0.05;
  group.add(floorHalo);

  group.visible = false;
  return { group, redLightMat, blueLightMat, sirenGlow };
}

function createRoadblockMesh() {
  const group = new THREE.Group();

  const barMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.75,
  });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

  const leftBarrier = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.05, 0.65),
    barMat,
  );
  leftBarrier.position.set(-2.6, 0.55, 0);
  const rightBarrier = leftBarrier.clone();
  rightBarrier.position.set(2.6, 0.55, 0);
  group.add(leftBarrier, rightBarrier);

  const beaconLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.3, 0.5),
    stripeMat,
  );
  beaconLeft.position.set(-4.5, 1.2, 0);
  const beaconRight = beaconLeft.clone();
  beaconRight.position.set(4.5, 1.2, 0);
  group.add(beaconLeft, beaconRight);

  group.visible = false;
  return { group, barMat, stripeMat };
}

function createSwapSpotMesh(spot) {
  const spec = getVehicleSpec(spot.vehicleId);
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.accent),
    emissive: new THREE.Color(spec.accent),
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.65,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.55, 4.1), bodyMat);
  body.position.set(0, 0.48, 0);
  group.add(body);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.42, 1.85),
    new THREE.MeshBasicMaterial({ color: 0x0f172a }),
  );
  canopy.position.set(0, 0.9, 0.15);
  group.add(canopy);

  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(spec.accent),
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.35, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  group.position.set(spot.x, 0, spot.z);
  group.rotation.y = spot.yaw;
  return { group, ring, ringMat };
}

function createWaypointBeacon() {
  const group = new THREE.Group();

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 3.8, 28, 24, 1, true),
    beamMat,
  );
  beam.position.y = 14;
  group.add(beam);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.85,
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.22, 12, 32),
    ringMat,
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.35;
  group.add(ring);

  const halo = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), ringMat);
  halo.position.y = 4.2;
  group.add(halo);

  group.visible = false;
  return { group, beamMat, ringMat, halo };
}

function createGpsChevron() {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.9,
  });
  const geo = new THREE.ConeGeometry(0.42, 1.15, 4);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  return { mesh, mat };
}

/**
 * Dual-mode Solara Bay 3D Engine:
 * - Idle orbit camera during Title/Planning screen
 * - Full 60 FPS drivable arcade physics, AI Police Cruisers, Predictive Roadblocks & Blind-Spot Swap
 */
export function mountSolaraEngine(
  container,
  { onTelemetry, onPauseToggle, onMissionComplete, onBusted } = {},
) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07060d);
  scene.fog = new THREE.FogExp2(0x07060d, 0.0085);

  const camera = new THREE.PerspectiveCamera(58, width / height, 0.2, 420);
  camera.position.set(0, 12, 30);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0x94a3b8, 0.72);
  scene.add(ambient);

  const sunLight = new THREE.DirectionalLight(0xfda4af, 0.9);
  sunLight.position.set(60, 95, -40);
  scene.add(sunLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 65, 170);
  cyanLight.position.set(-70, 32, -70);
  scene.add(cyanLight);

  const amberLight = new THREE.PointLight(0xf59e0b, 55, 170);
  amberLight.position.set(-70, 28, 70);
  scene.add(amberLight);

  const roseLight = new THREE.PointLight(0xf43f5e, 60, 170);
  roseLight.position.set(70, 30, -70);
  scene.add(roseLight);

  const purpleLight = new THREE.PointLight(0xa855f7, 55, 170);
  purpleLight.position.set(70, 28, 70);
  scene.add(purpleLight);

  const oceanGeo = new THREE.PlaneGeometry(760, 760);
  const oceanMat = new THREE.MeshBasicMaterial({ color: 0x050b18 });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.35;
  scene.add(ocean);

  const groundSize = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX + 12;
  const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0f101b,
    roughness: 0.88,
    metalness: 0.12,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  scene.add(ground);

  const grid = new THREE.GridHelper(groundSize, 44, 0x334155, 0x17192b);
  grid.position.y = 0.015;
  scene.add(grid);

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x161829,
    roughness: 0.78,
  });
  const roadNS = new THREE.Mesh(
    new THREE.PlaneGeometry(20, groundSize),
    roadMat,
  );
  roadNS.rotation.x = -Math.PI / 2;
  roadNS.position.y = 0.025;
  scene.add(roadNS);

  const roadEW = new THREE.Mesh(
    new THREE.PlaneGeometry(groundSize, 20),
    roadMat,
  );
  roadEW.rotation.x = -Math.PI / 2;
  roadEW.position.y = 0.028;
  scene.add(roadEW);

  const stripCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const stripRose = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const lineNS = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, groundSize),
    stripCyan,
  );
  lineNS.rotation.x = -Math.PI / 2;
  lineNS.position.y = 0.035;
  scene.add(lineNS);

  const lineEW = new THREE.Mesh(
    new THREE.PlaneGeometry(groundSize, 0.35),
    stripRose,
  );
  lineEW.rotation.x = -Math.PI / 2;
  lineEW.position.y = 0.036;
  scene.add(lineEW);

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.25,
  });
  const halfSpan = groundSize / 2;
  const barrierConfigs = [
    [0, 0.75, -halfSpan, groundSize, 1.5, 2],
    [0, 0.75, halfSpan, groundSize, 1.5, 2],
    [-halfSpan, 0.75, 0, 2, 1.5, groundSize],
    [halfSpan, 0.75, 0, 2, 1.5, groundSize],
  ];
  for (const [bx, by, bz, bw, bh, bd] of barrierConfigs) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallMat);
    barrier.position.set(bx, by, bz);
    scene.add(barrier);
  }

  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blockMat = new THREE.MeshStandardMaterial({
    color: 0x131126,
    emissive: 0x1e1b4b,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.6,
  });

  const buildings = new THREE.InstancedMesh(
    blockGeo,
    blockMat,
    CITY_BLOCKS.length,
  );
  const dummy = new THREE.Object3D();
  const tempColor = new THREE.Color();

  CITY_BLOCKS.forEach((b, idx) => {
    dummy.position.set(b.x, b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.updateMatrix();
    buildings.setMatrixAt(idx, dummy.matrix);
    tempColor.setHex(b.colorHex);
    buildings.setColorAt(idx, tempColor);
  });
  buildings.instanceMatrix.needsUpdate = true;
  if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
  scene.add(buildings);

  // Destructible Street Props
  const coneGeo = new THREE.ConeGeometry(0.42, 1.05, 8);
  const barrierGeo = new THREE.BoxGeometry(2.4, 0.85, 0.55);
  const propEntities = STREET_PROPS.map((prop) => {
    const isBarrier = prop.kind === "barrier";
    const mat = new THREE.MeshStandardMaterial({
      color: prop.colorHex,
      emissive: prop.colorHex,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    });
    const mesh = new THREE.Mesh(isBarrier ? barrierGeo : coneGeo, mat);
    const restY = isBarrier ? 0.42 : 0.52;
    mesh.position.set(prop.x, restY, prop.z);
    scene.add(mesh);

    return {
      ...prop,
      mesh,
      restY,
      smashed: false,
      x: prop.x,
      y: restY,
      z: prop.z,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
    };
  });

  const resetStreetProps = () => {
    for (const p of propEntities) {
      const origin = STREET_PROPS.find((s) => s.id === p.id);
      p.smashed = false;
      p.x = origin.x;
      p.z = origin.z;
      p.y = p.restY;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.spinX = 0;
      p.spinZ = 0;
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.set(0, 0, 0);
      p.mesh.visible = true;
    }
  };

  // Blind-Spot Swap Car Stashes
  const swapMeshes = SWAP_SPOTS.map((spot) => {
    const swapRig = createSwapSpotMesh(spot);
    swapRig.group.visible = false;
    scene.add(swapRig.group);
    return swapRig;
  });

  // Pool of 3 AI Police Cruiser Rigs + 1 Roadblock Rig
  const cruiserRigs = [
    createPoliceCruiserMesh(),
    createPoliceCruiserMesh(),
    createPoliceCruiserMesh(),
  ];
  cruiserRigs.forEach((rig) => scene.add(rig.group));

  const roadblockRig = createRoadblockMesh();
  scene.add(roadblockRig.group);

  // Player Car, Waypoint Beacon & Directional Chevron
  const playerRig = createPlayerCarMesh("#22d3ee");
  playerRig.group.visible = false;
  scene.add(playerRig.group);

  const beacon = createWaypointBeacon();
  scene.add(beacon.group);

  const gpsChevron = createGpsChevron();
  scene.add(gpsChevron.mesh);

  // Runtime engine state
  let mode = "preview"; // 'preview' | 'driving'
  let paused = false;
  let activePlan = null;
  let missionState = null;
  let policeState = createInitialPoliceSystem(0);
  let carState = createInitialCarState();
  let runElapsed = 0;
  let telemetryAccumulator = 0;
  let camPos = new THREE.Vector3(0, 12, 30);
  let camLook = new THREE.Vector3(0, 2, 0);

  const keyInput = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    drift: false,
    nitro: false,
  };

  const syncPlayerCarAppearance = (vehicleId) => {
    const spec = getVehicleSpec(vehicleId);
    playerRig.bodyMat.color.set(spec.accent);
    playerRig.bodyMat.emissive.set(spec.accent);
    playerRig.underglowMat.color.set(spec.accent);
  };

  const triggerSwap = () => {
    if (mode !== "driving" || paused) return;
    const outcome = executeVehicleSwap(policeState, carState, missionState);
    if (!outcome.swapped) return;

    policeState = outcome.policeState;
    carState = outcome.carState;
    missionState = outcome.missionState;
    syncPlayerCarAppearance(carState.vehicleId);
    emitTelemetry();
  };

  const applyKey = (code, pressed) => {
    switch (code) {
      case "KeyW":
      case "ArrowUp":
        keyInput.forward = pressed;
        return true;
      case "KeyS":
      case "ArrowDown":
        keyInput.backward = pressed;
        return true;
      case "KeyA":
      case "ArrowLeft":
        keyInput.left = pressed;
        return true;
      case "KeyD":
      case "ArrowRight":
        keyInput.right = pressed;
        return true;
      case "Space":
        keyInput.drift = pressed;
        return true;
      case "ShiftLeft":
      case "ShiftRight":
        keyInput.nitro = pressed;
        return true;
      default:
        return false;
    }
  };

  const handleKeyDown = (e) => {
    if (mode !== "driving") return;
    if (e.code === "Escape") {
      e.preventDefault();
      if (onPauseToggle) onPauseToggle();
      return;
    }
    if (e.code === "KeyE" && !e.repeat) {
      e.preventDefault();
      triggerSwap();
      return;
    }
    if (applyKey(e.code, true)) {
      e.preventDefault();
    }
  };

  const handleKeyUp = (e) => {
    if (applyKey(e.code, false)) {
      e.preventDefault();
    }
  };

  const handleBlur = () => {
    Object.keys(keyInput).forEach((k) => {
      keyInput[k] = false;
    });
  };

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", handleBlur);

  const handleResize = () => {
    const nextW = container.clientWidth || window.innerWidth;
    const nextH = container.clientHeight || window.innerHeight;
    camera.aspect = nextW / nextH;
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH);
  };
  window.addEventListener("resize", handleResize);

  const emitTelemetry = () => {
    if (!onTelemetry || !activePlan) return;
    const district = getDistrictAt(carState.x, carState.z);
    const vehicleSpec = getVehicleSpec(carState.vehicleId);
    const activeWaypoint = getActiveWaypoint(missionState);
    const waypointDistance = activeWaypoint
      ? Math.round(
          Math.hypot(
            activeWaypoint.x - carState.x,
            activeWaypoint.z - carState.z,
          ),
        )
      : 0;
    const nearbySwapSpot = findNearbySwapSpot(carState, carState.vehicleId);

    const dispatch = evaluateDispatchState({
      districtId: district.id,
      speedKmh: carState.speedKmh,
      heatStars:
        missionState?.heatStars ?? activePlan.approach?.initialHeat ?? 1,
      vehicleColor: vehicleSpec.colorLabel,
      vehicleName: vehicleSpec.name,
      usingAlleys: district.id === "backlot_alleys",
    });

    onTelemetry({
      x: carState.x,
      z: carState.z,
      yaw: carState.yaw,
      speedKmh: carState.speedKmh,
      nitro: Math.round(carState.nitro),
      isDrifting: carState.isDrifting,
      isNitroActive: carState.isNitroActive,
      activeDriftPoints: carState.activeDriftPoints,
      totalDriftScore: carState.totalDriftScore,
      activeVehicle: vehicleSpec,
      district,
      dispatch,
      missionState,
      activeWaypoint,
      waypointDistance,
      nearbySwapSpot,
      policeUnits: policeState.units.map((u) => ({
        id: u.id,
        x: u.x,
        z: u.z,
        role: u.role,
      })),
      roadblock:
        policeState.roadblock && !policeState.roadblock.breached
          ? policeState.roadblock
          : null,
      bustedProgress: Math.round(policeState.bustedProgress || 0),
      confusionTimer: Math.round((policeState.confusionTimer || 0) * 10) / 10,
      elapsedSeconds: runElapsed,
    });
  };

  let frameId = 0;
  let lastTime = performance.now();
  let previewTime = 0;

  const animate = (now) => {
    frameId = window.requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (mode === "preview") {
      previewTime += dt;
      camera.fov = 58;
      camera.updateProjectionMatrix();
      camera.position.set(
        Math.sin(previewTime * 0.22) * 18,
        14 + Math.cos(previewTime * 0.35) * 1.5,
        36 + Math.cos(previewTime * 0.18) * 12,
      );
      camera.lookAt(0, 4, -28);
      renderer.render(scene, camera);
      return;
    }

    if (!paused) {
      runElapsed += dt;
      carState = stepCarPhysics(carState, keyInput, dt, CITY_BLOCKS);

      // Destructible street props collision
      let newlySmashedProps = 0;
      for (const p of propEntities) {
        if (!p.smashed) {
          const dist = Math.hypot(carState.x - p.x, carState.z - p.z);
          if (dist < 2.45) {
            p.smashed = true;
            newlySmashedProps += 1;
            const speed = Math.max(12, Math.hypot(carState.vx, carState.vz));
            p.vx = carState.vx * 1.35 + (Math.random() - 0.5) * 8;
            p.vz = carState.vz * 1.35 + (Math.random() - 0.5) * 8;
            p.vy = 6 + speed * 0.22;
            p.spinX = (Math.random() - 0.5) * 14;
            p.spinZ = (Math.random() - 0.5) * 14;
            carState.nitro = Math.min(100, carState.nitro + 6);
            carState.impactIntensity = Math.max(carState.impactIntensity, 0.25);
          }
        } else if (p.y > 0.2 || Math.abs(p.vy) > 0.1) {
          p.x += p.vx * dt;
          p.z += p.vz * dt;
          p.vy -= 22 * dt;
          p.y += p.vy * dt;
          if (p.y <= 0.25) {
            p.y = 0.25;
            p.vy = 0;
            p.vx *= 0.65;
            p.vz *= 0.65;
          }
          p.mesh.position.set(p.x, p.y, p.z);
          p.mesh.rotation.x += p.spinX * dt;
          p.mesh.rotation.z += p.spinZ * dt;
        }
      }

      // Advance Mission Checkpoints & Safehouse Extraction
      const progress = stepMissionProgress(missionState, {
        x: carState.x,
        z: carState.z,
        newlySmashedProps,
      });
      missionState = progress.missionState;

      // Step AI Police Cruisers, Predictive Roadblocks & Busted Check
      const policeStep = stepPoliceSystem(
        policeState,
        carState,
        missionState?.heatStars ?? 0,
        dt,
        CITY_BLOCKS,
      );
      policeState = policeStep.policeState;
      carState = {
        ...carState,
        ...policeStep.carPatch,
        speedKmh: Math.round(
          Math.hypot(policeStep.carPatch.vx, policeStep.carPatch.vz) * 3.6,
        ),
      };

      if (policeState.isBusted) {
        paused = true;
        handleBlur();
        emitTelemetry();
        if (onBusted) {
          onBusted(
            calculateRunScorecard(missionState, {
              elapsedSeconds: runElapsed,
              totalDriftScore: carState.totalDriftScore,
              busted: true,
            }),
            missionState,
          );
        }
      } else if (progress.eventType === "OBJECTIVE_COMPLETE") {
        emitTelemetry();
      } else if (progress.eventType === "HEIST_COMPLETE") {
        paused = true;
        handleBlur();
        emitTelemetry();
        if (onMissionComplete) {
          onMissionComplete(
            calculateRunScorecard(missionState, {
              elapsedSeconds: runElapsed,
              totalDriftScore: carState.totalDriftScore,
              busted: false,
            }),
            missionState,
          );
        }
      }
    }

    // Sync AI Police Cruiser Meshes & Flashing Sirens
    const sirenFlash = Math.floor(now / 160) % 2 === 0;
    cruiserRigs.forEach((rig, idx) => {
      const unit = policeState.units[idx];
      if (!unit) {
        rig.group.visible = false;
        return;
      }
      rig.group.visible = true;
      rig.group.position.set(unit.x, 0, unit.z);
      rig.group.rotation.y = unit.yaw;
      rig.redLightMat.color.setHex(sirenFlash ? 0xff2e63 : 0x450a0a);
      rig.blueLightMat.color.setHex(sirenFlash ? 0x0c4a6e : 0x38bdf8);
      rig.sirenGlow.color.setHex(sirenFlash ? 0xf43f5e : 0x38bdf8);
    });

    // Sync Predictive Roadblock Mesh
    if (policeState.roadblock && !policeState.roadblock.breached) {
      roadblockRig.group.visible = true;
      roadblockRig.group.position.set(
        policeState.roadblock.x,
        0,
        policeState.roadblock.z,
      );
      roadblockRig.group.rotation.y = policeState.roadblock.yaw;
      roadblockRig.stripeMat.color.setHex(sirenFlash ? 0xfbbf24 : 0xf43f5e);
    } else {
      roadblockRig.group.visible = false;
    }

    // Pulse Swap Car Stashes
    swapMeshes.forEach((swapRig) => {
      swapRig.group.visible = true;
      swapRig.ringMat.opacity = 0.45 + Math.sin(now * 0.005) * 0.25;
    });

    // Sync Waypoint Beacon & Floating GPS Arrow
    const activeWaypoint = getActiveWaypoint(missionState);
    if (activeWaypoint) {
      beacon.group.visible = true;
      beacon.group.position.set(activeWaypoint.x, 0, activeWaypoint.z);
      beacon.halo.rotation.y += dt * 2.4;
      beacon.halo.position.y = 4.0 + Math.sin(now * 0.004) * 0.6;
      const isSafehouse = activeWaypoint.kind === "safehouse";
      beacon.beamMat.color.setHex(isSafehouse ? 0x10b981 : 0x22d3ee);
      beacon.ringMat.color.setHex(isSafehouse ? 0x10b981 : 0xf59e0b);

      gpsChevron.mesh.visible = true;
      gpsChevron.mesh.position.set(carState.x, 2.35, carState.z);
      const targetAngle = Math.atan2(
        -(activeWaypoint.x - carState.x),
        -(activeWaypoint.z - carState.z),
      );
      gpsChevron.mesh.rotation.y = targetAngle;
      gpsChevron.mat.color.setHex(isSafehouse ? 0x10b981 : 0x22d3ee);
    } else {
      beacon.group.visible = false;
      gpsChevron.mesh.visible = false;
    }

    // Sync Player Car Mesh
    playerRig.group.position.set(carState.x, 0, carState.z);
    playerRig.group.rotation.y = carState.yaw;

    const spinDelta = carState.forwardSpeed * dt * 1.8;
    playerRig.wheels.forEach((wheel) => {
      wheel.rotation.x += spinDelta;
    });
    playerRig.taillightMat.color.setHex(
      carState.isBraking ? 0xff2e63 : 0x881337,
    );
    playerRig.nitroMat.opacity = carState.isNitroActive
      ? 0.9
      : carState.isDrifting
        ? 0.35
        : 0;

    // Dynamic Chase Camera
    const forwardX = -Math.sin(carState.yaw);
    const forwardZ = -Math.cos(carState.yaw);
    const speedRatio = Math.min(1, carState.speedKmh / 165);
    const camDistance = 11.2 + speedRatio * 2.2;
    const camHeight = 4.9 + speedRatio * 0.9;

    const shake =
      carState.impactIntensity > 0.05
        ? (Math.random() - 0.5) * carState.impactIntensity * 0.85
        : 0;

    const desiredPos = new THREE.Vector3(
      carState.x - forwardX * camDistance + shake,
      camHeight + Math.abs(shake) * 0.5,
      carState.z - forwardZ * camDistance + shake,
    );
    const desiredLook = new THREE.Vector3(
      carState.x + forwardX * 9.5,
      1.6,
      carState.z + forwardZ * 9.5,
    );

    const followAlpha = 1 - Math.exp(-8.5 * dt);
    camPos.lerp(desiredPos, followAlpha);
    camLook.lerp(desiredLook, followAlpha);

    const targetFov = 58 + speedRatio * 9 + (carState.isNitroActive ? 6 : 0);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-7 * dt));
      camera.updateProjectionMatrix();
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    telemetryAccumulator += dt;
    if (telemetryAccumulator >= 0.066) {
      telemetryAccumulator = 0;
      emitTelemetry();
    }

    renderer.render(scene, camera);
  };
  frameId = window.requestAnimationFrame(animate);

  return {
    startSession(missionPlan, runKind = "heist") {
      activePlan = missionPlan;
      missionState = createInitialMissionState(missionPlan, runKind);
      policeState = createInitialPoliceSystem(missionState.heatStars);
      resetStreetProps();

      const spec = getVehicleSpec(missionPlan.vehicle?.id);
      carState = createInitialCarState({
        vehicleId: spec.id,
        districtId: missionPlan.district?.id || "neon_strip",
      });
      syncPlayerCarAppearance(spec.id);
      playerRig.group.visible = true;

      const fx = -Math.sin(carState.yaw);
      const fz = -Math.cos(carState.yaw);
      camPos.set(carState.x - fx * 12, 5.4, carState.z - fz * 12);
      camLook.set(carState.x + fx * 9, 1.6, carState.z + fz * 9);

      runElapsed = 0;
      telemetryAccumulator = 0;
      paused = false;
      mode = "driving";
      emitTelemetry();
    },

    finishRun() {
      paused = true;
      handleBlur();
      return calculateRunScorecard(missionState, {
        elapsedSeconds: runElapsed,
        totalDriftScore: carState.totalDriftScore,
        busted: false,
      });
    },

    stopSession() {
      mode = "preview";
      paused = false;
      playerRig.group.visible = false;
      beacon.group.visible = false;
      gpsChevron.mesh.visible = false;
      roadblockRig.group.visible = false;
      cruiserRigs.forEach((rig) => {
        rig.group.visible = false;
      });
      swapMeshes.forEach((s) => {
        s.group.visible = false;
      });
      handleBlur();
    },

    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      if (paused) handleBlur();
    },

    setVirtualInput(actionKey, pressed) {
      if (Object.prototype.hasOwnProperty.call(keyInput, actionKey)) {
        keyInput[actionKey] = Boolean(pressed);
      }
    },

    dispose() {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("resize", handleResize);
      blockGeo.dispose();
      blockMat.dispose();
      coneGeo.dispose();
      barrierGeo.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
