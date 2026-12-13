// Todo:
// -> render lightweight transparent Three.js ambient Trion layer
//     -> spawn instanced 3D Trion cubes drifting upward with gentle tumble
//     -> render subtle 3D Border Trigger halo reacting to damped pointer parallax
//     -> cap DPR, pause on hidden tab or low-power mode, and dispose cleanly

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface TrionScene3DProps {
  accentHex: number;
  isRunning: boolean;
  enabled: boolean;
  lowPowerMode: boolean;
}

interface CubeSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  rotSpeed: number;
  scale: number;
  phase: number;
}

// --- Three.js Trion Ambient Overlay ---

export function TrionScene3D({
  accentHex,
  isRunning,
  enabled,
  lowPowerMode,
}: TrionScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const runningRef = useRef(isRunning);
  const accentRef = useRef(accentHex);

  runningRef.current = isRunning;
  accentRef.current = accentHex;

  useEffect(
    function mountTrionWebGL() {
      const container = containerRef.current;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!container || !enabled || lowPowerMode || reducedMotion) return;

      const width = window.innerWidth;
      const height = window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
      camera.position.set(0, 0, 12);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        return;
      }

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      // Lighting for soft Trion crystal faces
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
      const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
      dirLight.position.set(6, 8, 10);
      scene.add(ambientLight, dirLight);

      // Instanced floating 3D Trion Cubes (1 draw call for entire particle field)
      const count = 34;
      const cubeGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
      const cubeMat = new THREE.MeshStandardMaterial({
        color: accentRef.current,
        emissive: accentRef.current,
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.15,
        transparent: true,
        opacity: 0.34,
      });
      const cubes = new THREE.InstancedMesh(cubeGeo, cubeMat, count);
      scene.add(cubes);

      const seeds: CubeSeed[] = Array.from({ length: count }, (_, idx) => {
        // Push cubes mostly to the scenic perimeter so the center timer stays unobstructed
        const side = idx % 2 === 0 ? -1 : 1;
        const spreadX = side * (3.2 + Math.random() * 6.8);
        return {
          x: spreadX,
          y: (Math.random() - 0.5) * 11,
          z: -2 - Math.random() * 6,
          speed: 0.22 + Math.random() * 0.34,
          rotSpeed: 0.3 + Math.random() * 0.65,
          scale: 0.45 + Math.random() * 0.95,
          phase: Math.random() * Math.PI * 2,
        };
      });

      // Subtle wireframe Trigger Halo centered behind HUD
      const haloGeo = new THREE.TorusGeometry(3.45, 0.015, 8, 72);
      const haloMat = new THREE.MeshBasicMaterial({
        color: accentRef.current,
        transparent: true,
        opacity: 0.22,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(0, -0.15, -3.5);
      scene.add(halo);

      const outerRingGeo = new THREE.RingGeometry(4.05, 4.08, 64);
      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
      });
      const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
      outerRing.position.set(0, -0.15, -4.2);
      scene.add(outerRing);

      const dummy = new THREE.Object3D();
      const targetColor = new THREE.Color(accentRef.current);
      const pointerTarget = { x: 0, y: 0 };
      const pointerCurrent = { x: 0, y: 0 };

      const handlePointerMove = (e: PointerEvent) => {
        pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * -2;
      };

      const handleResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      };

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("resize", handleResize);

      const clock = new THREE.Clock();
      let rafId = 0;

      const renderFrame = () => {
        rafId = requestAnimationFrame(renderFrame);
        if (document.hidden) return;

        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        const energyBoost = runningRef.current ? 1.55 : 0.7;

        // Smoothly interpolate Trion accent hue when user switches palette or scene
        targetColor.setHex(accentRef.current);
        cubeMat.color.lerp(targetColor, delta * 3);
        cubeMat.emissive.lerp(targetColor, delta * 3);
        haloMat.color.lerp(targetColor, delta * 3);

        // Smooth camera parallax damping
        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * Math.min(1, delta * 3.5);
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * Math.min(1, delta * 3.5);
        camera.position.x = pointerCurrent.x * 0.55;
        camera.position.y = pointerCurrent.y * 0.38;
        camera.lookAt(0, 0, -2);

        for (let i = 0; i < count; i += 1) {
          const s = seeds[i];
          s.y += delta * s.speed * energyBoost;
          if (s.y > 6.2) s.y = -6.2;

          dummy.position.set(
            s.x + Math.sin(elapsed * 0.6 + s.phase) * 0.25,
            s.y,
            s.z,
          );
          dummy.rotation.set(
            elapsed * s.rotSpeed * 0.6 + s.phase,
            elapsed * s.rotSpeed + s.phase,
            0,
          );
          const pulse = s.scale * (0.92 + Math.sin(elapsed * 1.8 + s.phase) * 0.08);
          dummy.scale.setScalar(pulse);
          dummy.updateMatrix();
          cubes.setMatrixAt(i, dummy.matrix);
        }
        cubes.instanceMatrix.needsUpdate = true;

        halo.rotation.z += delta * 0.14 * energyBoost;
        halo.rotation.x = Math.sin(elapsed * 0.35) * 0.18;
        halo.rotation.y = Math.cos(elapsed * 0.28) * 0.18;
        outerRing.rotation.z -= delta * 0.08 * energyBoost;

        renderer.render(scene, camera);
      };

      renderFrame();

      return function disposeTrionWebGL() {
        cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("resize", handleResize);
        cubeGeo.dispose();
        cubeMat.dispose();
        haloGeo.dispose();
        haloMat.dispose();
        outerRingGeo.dispose();
        outerRingMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    },
    [enabled, lowPowerMode],
  );

  if (!enabled || lowPowerMode) return null;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    />
  );
}

// --- end of Three.js Trion Ambient Overlay ---
