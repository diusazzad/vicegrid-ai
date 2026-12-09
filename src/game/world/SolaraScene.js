import * as THREE from "three";
import { CITY_BLOCKS, WORLD_BOUNDS, getDistrictAt } from "./cityLayout.js";
import {
  createInitialCarState,
  getVehicleSpec,
  stepCarPhysics,
} from "../physics/carPhysics.js";
import { evaluateDispatchState } from "../ai/tacticalEngine.js";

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

  // Main chassis (front points along -Z)
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.58, 4.35),
    bodyMat,
  );
  chassis.position.set(0, 0.52, 0);
  group.add(chassis);

  // Cabin canopy
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.48, 2.05),
    glassMat,
  );
  cabin.position.set(0, 0.96, 0.22);
  group.add(cabin);

  // Underglow strip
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

  // Headlights (-Z front)
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const hlLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.08),
    headlightMat,
  );
  hlLeft.position.set(-0.66, 0.55, -2.18);
  const hlRight = hlLeft.clone();
  hlRight.position.x = 0.66;
  group.add(hlLeft, hlRight);

  // Brake / Tail lights (+Z rear)
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xbe123c });
  const tlLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.16, 0.08),
    taillightMat,
  );
  tlLeft.position.set(-0.62, 0.58, 2.18);
  const tlRight = tlLeft.clone();
  tlRight.position.x = 0.62;
  group.add(tlLeft, tlRight);

  // Nitro exhaust flames (+Z rear)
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

  // 4 Wheels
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

/**
 * Dual-mode Solara Bay 3D Engine:
 * - Idle orbit camera during Title/Planning screen
 * - Full 60 FPS drivable arcade physics + chase camera once session starts
 */
export function mountSolaraEngine(
  container,
  { onTelemetry, onPauseToggle } = {},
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

  // Lighting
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

  // Coastal ocean bay plane beneath city deck
  const oceanGeo = new THREE.PlaneGeometry(760, 760);
  const oceanMat = new THREE.MeshBasicMaterial({ color: 0x050b18 });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.35;
  scene.add(ocean);

  // Main asphalt city deck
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

  // Subtle synthwave road grid
  const grid = new THREE.GridHelper(groundSize, 44, 0x334155, 0x17192b);
  grid.position.y = 0.015;
  scene.add(grid);

  // Cross-city main avenues (x=0 and z=0) + neon center strips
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

  // Perimeter glowing curb guardrails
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

  // Build Solara Bay blocks from shared deterministic CITY_BLOCKS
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

  // Player Car Setup
  const playerRig = createPlayerCarMesh("#22d3ee");
  playerRig.group.visible = false;
  scene.add(playerRig.group);

  // Runtime engine state
  let mode = "preview"; // 'preview' | 'driving'
  let paused = false;
  let activePlan = null;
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
    const dispatch = evaluateDispatchState({
      districtId: district.id,
      speedKmh: carState.speedKmh,
      heatStars: activePlan.approach?.initialHeat ?? 1,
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
      district,
      dispatch,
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
    }

    // Sync 3D Car Mesh
    playerRig.group.position.set(carState.x, 0, carState.z);
    playerRig.group.rotation.y = carState.yaw;

    // Visual wheel spin & brake/nitro glow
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
    startSession(missionPlan) {
      activePlan = missionPlan;
      const spec = getVehicleSpec(missionPlan.vehicle?.id);
      carState = createInitialCarState({
        vehicleId: spec.id,
        districtId: missionPlan.district?.id || "neon_strip",
      });
      playerRig.bodyMat.color.set(spec.accent);
      playerRig.bodyMat.emissive.set(spec.accent);
      playerRig.underglowMat.color.set(spec.accent);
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

    stopSession() {
      mode = "preview";
      paused = false;
      playerRig.group.visible = false;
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
