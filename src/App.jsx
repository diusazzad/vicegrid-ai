import React, { useEffect, useRef } from 'react';
import { mountSolaraPreview } from './game/world/SolaraScene.js';
import TitleScreen from './components/TitleScreen.jsx';

export default function App() {
  const mountRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;
    const cleanup = mountSolaraPreview(el);
    return () => cleanup();
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#07060d]">
      <div ref={mountRef} className="absolute inset-0" aria-label="Solara Bay 3D Viewport" />
      <TitleScreen />
    </div>
  );
}
