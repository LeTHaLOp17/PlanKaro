import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useSharedDayPhase } from '../../lib/dayPhase';

const PHASE_PALETTE = {
  dawn: { main: 0xff8fab, rim: 0xffd166, ringA: 0xf9a8d4, ringB: 0xfdba74, particle: 0xffe0b5 },
  day: { main: 0x007aff, rim: 0x5ac8fa, ringA: 0x60a5fa, ringB: 0x818cf8, particle: 0xbfdbfe },
  dusk: { main: 0xa855f7, rim: 0xfb7185, ringA: 0xc084fc, ringB: 0xf97316, particle: 0xfecdd3 },
  night: { main: 0x6366f1, rim: 0x38bdf8, ringA: 0x818cf8, ringB: 0x34d399, particle: 0xe0e7ff },
} as const;

interface LiquidGlass3DProps {
  className?: string;
  compact?: boolean;
}

/**
 * Interactive GPU-accelerated Three.js 3D Liquid Glass Prism & Orbiting Rings.
 * Reacts smoothly to pointer movement and syncs live with the Home Day/Night phase.
 */
export function LiquidGlass3D({ className = '', compact = false }: LiquidGlass3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const phase = useSharedDayPhase();
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = Math.max(120, container.clientWidth);
    const height = Math.max(120, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = compact ? 5.1 : 4.6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Soft studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(PHASE_PALETTE[phaseRef.current].main, 38, 20);
    keyLight.position.set(3.5, 3, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(PHASE_PALETTE[phaseRef.current].rim, 30, 20);
    rimLight.position.set(-3.8, -2.2, 2.6);
    scene.add(rimLight);

    // Core Liquid Glass Icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(compact ? 1.0 : 1.15, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: PHASE_PALETTE[phaseRef.current].main,
      metalness: 0.12,
      roughness: 0.14,
      transmission: 0.72,
      thickness: 1.4,
      ior: 1.45,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.92,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Subtle crisp wireframe shell for 3D depth
    const wireGeo = new THREE.IcosahedronGeometry(compact ? 1.04 : 1.19, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    group.add(wireMesh);

    // Twin Orbiting Glass Rings
    const ringAGeo = new THREE.TorusGeometry(compact ? 1.48 : 1.65, 0.045, 20, 96);
    const ringAMat = new THREE.MeshStandardMaterial({
      color: PHASE_PALETTE[phaseRef.current].ringA,
      roughness: 0.2,
      metalness: 0.65,
      transparent: true,
      opacity: 0.85,
    });
    const ringA = new THREE.Mesh(ringAGeo, ringAMat);
    ringA.rotation.x = Math.PI * 0.36;
    ringA.rotation.y = Math.PI * 0.15;
    group.add(ringA);

    const ringBGeo = new THREE.TorusGeometry(compact ? 1.78 : 1.98, 0.03, 16, 96);
    const ringBMat = new THREE.MeshStandardMaterial({
      color: PHASE_PALETTE[phaseRef.current].ringB,
      roughness: 0.22,
      metalness: 0.7,
      transparent: true,
      opacity: 0.72,
    });
    const ringB = new THREE.Mesh(ringBGeo, ringBMat);
    ringB.rotation.x = -Math.PI * 0.28;
    ringB.rotation.y = Math.PI * 0.4;
    group.add(ringB);

    // Shimmering ambient 3D particles
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.0 + Math.random() * 1.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: PHASE_PALETTE[phaseRef.current].particle,
      size: 0.065,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(pGeo, pMat);
    group.add(particles);

    // Smooth pointer-driven rotation
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      targetY = Math.max(-0.9, Math.min(0.9, nx * 0.85));
      targetX = Math.max(-0.6, Math.min(0.6, ny * 0.55));
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(120, container.clientWidth);
      const h = Math.max(120, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const targetColorMain = new THREE.Color();
    const targetColorRim = new THREE.Color();
    const targetColorRingA = new THREE.Color();
    const targetColorRingB = new THREE.Color();
    const targetColorP = new THREE.Color();

    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();

      // Smoothly crossfade 3D colors to match active Day/Night/Dawn/Dusk phase
      const pal = PHASE_PALETTE[phaseRef.current];
      targetColorMain.setHex(pal.main);
      targetColorRim.setHex(pal.rim);
      targetColorRingA.setHex(pal.ringA);
      targetColorRingB.setHex(pal.ringB);
      targetColorP.setHex(pal.particle);

      coreMat.color.lerp(targetColorMain, 0.05);
      keyLight.color.lerp(targetColorMain, 0.05);
      rimLight.color.lerp(targetColorRim, 0.05);
      ringAMat.color.lerp(targetColorRingA, 0.05);
      ringBMat.color.lerp(targetColorRingB, 0.05);
      pMat.color.lerp(targetColorP, 0.05);

      coreMesh.rotation.y = t * 0.35;
      coreMesh.rotation.x = Math.sin(t * 0.4) * 0.2;
      wireMesh.rotation.y = -t * 0.2;
      wireMesh.rotation.z = t * 0.12;
      ringA.rotation.z = t * 0.32;
      ringB.rotation.z = -t * 0.24;
      particles.rotation.y = t * 0.08;

      group.position.y = Math.sin(t * 1.4) * 0.12;
      group.rotation.x += (targetX - group.rotation.x) * 0.06;
      group.rotation.y += (targetY - group.rotation.y) * 0.06;

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onLeave);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringAGeo.dispose();
      ringAMat.dispose();
      ringBGeo.dispose();
      ringBMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact]);

  return (
    <div
      ref={hostRef}
      className={`relative select-none touch-none ${className}`}
      aria-label="Interactive 3D Liquid Glass Prism"
    />
  );
}
