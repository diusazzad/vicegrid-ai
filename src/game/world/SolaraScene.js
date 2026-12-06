import * as THREE from 'three';

/**
 * Phase 0 Three.js viewport bootstrap for Solara Bay.
 * Renders an animated neon coastal skyline & synthwave grid preview at 60 FPS.
 */
export function mountSolaraPreview(container) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07060d);
  scene.fog = new THREE.FogExp2(0x07060d, 0.018);

  const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 220);
  camera.position.set(0, 10, 28);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0x6ee7b7, 0.45);
  scene.add(ambient);

  const cyanLight = new THREE.PointLight(0x22d3ee, 45, 70);
  cyanLight.position.set(-14, 14, 10);
  scene.add(cyanLight);

  const pinkLight = new THREE.PointLight(0xf43f5e, 45, 70);
  pinkLight.position.set(14, 14, -8);
  scene.add(pinkLight);

  const grid = new THREE.GridHelper(180, 45, 0xf43f5e, 0x1e293b);
  grid.position.y = 0;
  scene.add(grid);

  // Stylized instanced Solara Bay neon skyline blocks
  const blockCount = 64;
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blockMat = new THREE.MeshStandardMaterial({
    color: 0x131126,
    emissive: 0x1e1b4b,
    emissiveIntensity: 0.65,
    roughness: 0.35,
    metalness: 0.6,
  });

  const buildings = new THREE.InstancedMesh(blockGeo, blockMat, blockCount);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < blockCount; i++) {
    const lane = i % 2 === 0 ? -1 : 1;
    const x = lane * (9 + (i % 5) * 4.5);
    const z = -Math.floor(i / 2) * 5.2 + 12;
    const h = 3 + ((i * 7) % 14);
    dummy.position.set(x, h / 2, z);
    dummy.scale.set(2.8, h, 3.2);
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);

    color.setHex(i % 3 === 0 ? 0x22d3ee : i % 3 === 1 ? 0xf43f5e : 0xa855f7);
    buildings.setColorAt(i, color);
  }
  buildings.instanceMatrix.needsUpdate = true;
  if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
  scene.add(buildings);

  const handleResize = () => {
    const nextW = container.clientWidth || window.innerWidth;
    const nextH = container.clientHeight || window.innerHeight;
    camera.aspect = nextW / nextH;
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH);
  };
  window.addEventListener('resize', handleResize);

  let frameId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    frameId = window.requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    camera.position.x = Math.sin(t * 0.25) * 3.5;
    camera.position.y = 8.5 + Math.cos(t * 0.4) * 0.9;
    camera.lookAt(0, 2.5, -24);
    grid.position.z = (t * 6) % 4;
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    window.cancelAnimationFrame(frameId);
    window.removeEventListener('resize', handleResize);
    blockGeo.dispose();
    blockMat.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
}
