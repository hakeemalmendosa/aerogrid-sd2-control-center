import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Box, Layers, ShieldAlert, Info } from 'lucide-react';
import type { ThemeMode } from '../App';

type SceneMode = 'pod' | 'station';

interface AnnotationPin {
  id: string;
  label: string;
  spec: string;
  detail: string;
  position: [number, number, number];
}

const POD_PINS: AnnotationPin[] = [
  {
    id: 'pod-shell',
    label: 'Teardrop SLA/PETG Housing',
    spec: '≤ 1.80 kg (Actual: 1.74 kg)',
    detail: 'Smooth photopolymer shell fabricated via Stereolithography (SLA) for wind-tunnel boundary-layer repeatability; drives +22% endurance gain per SAR 1,000 (IS2).',
    position: [0, 0.72, 0.1],
  },
  {
    id: 'pod-naca',
    label: 'Flush NACA Passive Intake',
    spec: 'ΔT ≤ 12 °C (Zero Fan Power)',
    detail: 'Submerged NACA duct draws ambient tunnel airflow across internal payload electronics without protruding drag scoops.',
    position: [0.55, 0.32, 0.48],
  },
  {
    id: 'pod-exhaust',
    label: 'Rear Exhaust Vent Louvers',
    spec: 'Low-Wake Pressure Recovery',
    detail: 'Tapered aft louver slots vent warm air smoothly into the wake to prevent boundary-layer separation.',
    position: [-0.95, 0.25, 0.32],
  },
  {
    id: 'pod-window',
    label: 'Optical Camera Viewport',
    spec: 'Bench Optical Rig (No CV)',
    detail: 'Flush acrylic dome housing calibrated mass-dummy payload for wind-tunnel balance testing. Computer Vision vehicle detection is explicitly excluded.',
    position: [1.15, -0.05, 0.25],
  },
  {
    id: 'pod-rails',
    label: 'Dual Aluminum Mounting Rails',
    spec: 'COSO Dual-Approved PO: SAR 1,450',
    detail: 'Quick-attach wind-tunnel sting & bench fixture rails with M4 stainless fasteners and vibration isolation dampers.',
    position: [0, 0.92, -0.25],
  },
];

const STATION_PINS: AnnotationPin[] = [
  {
    id: 'st-footprint',
    label: 'Compact 5S Workbench',
    spec: '1.8 m² ≤ 2.0 m² Limit',
    detail: '1.5 m × 1.2 m steel-frame lab bench sized strictly within the KFUPM laboratory floor-space cap.',
    position: [0, 0.1, 0.95],
  },
  {
    id: 'st-shadow',
    label: '5S Shadow-Board Tool Wall',
    spec: 'Zero-Search Tool Retrieval',
    detail: 'Color-coded EVA foam outlines for hex drivers, voltage tester, and safety PPE enforcing Sort, Set in Order, Shine, Standardize, Sustain (5S).',
    position: [0, 1.35, -0.72],
  },
  {
    id: 'st-lipo',
    label: 'LiPo Fire-Safe Charging Bay',
    spec: '2× 6S 5200mAh High-C Packs',
    detail: 'Dedicated dual-channel smart balance charger inside fire-rated containment bags; BOM PO SAR 1,100 (COSO dual approval enforced).',
    position: [-0.95, 0.62, -0.1],
  },
  {
    id: 'st-jig',
    label: 'Quick-Release Alignment Jig',
    spec: '42 s Bench Swap Cycle',
    detail: 'CNC-cut PETG alignment cradle with toggle clamps enabling repeatable single-motion battery swap without connector strain.',
    position: [0.65, 0.52, 0.18],
  },
  {
    id: 'st-zones',
    label: 'Max 2-Operator Ergonomic Zones',
    spec: 'ISE Labor Driver: SAR 18/hr',
    detail: 'High-visibility floor tape separates Operator A (Pod Docking) and Operator B (Battery Swap & Telemetry Log) to prevent bench congestion.',
    position: [0.95, -0.45, 0.85],
  },
];

interface LabPrototype3DViewerProps {
  theme?: ThemeMode;
}

export function LabPrototype3DViewer({ theme = 'dark' }: LabPrototype3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sceneMode, setSceneMode] = useState<SceneMode>('pod');
  const [selectedPin, setSelectedPin] = useState<AnnotationPin>(POD_PINS[0]);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [pinScreenCoords, setPinScreenCoords] = useState<Array<{ id: string; x: number; y: number; visible: boolean }>>([]);

  const orbitRef = useRef({
    theta: 0.65,
    phi: 1.15,
    radius: 4.3,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    autoRotate: true,
  });

  const activePins = sceneMode === 'pod' ? POD_PINS : STATION_PINS;
  const isDark = theme === 'dark';

  useEffect(() => {
    setSelectedPin(sceneMode === 'pod' ? POD_PINS[0] : STATION_PINS[0]);
    orbitRef.current = {
      theta: sceneMode === 'pod' ? 0.65 : 0.55,
      phi: sceneMode === 'pod' ? 1.15 : 1.05,
      radius: sceneMode === 'pod' ? 4.2 : 4.9,
      isDragging: false,
      lastX: 0,
      lastY: 0,
      autoRotate: true,
    };
  }, [sceneMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError('WebGL is unavailable in this browser context. Inspect engineering pin specifications on the right.');
      return;
    }

    setWebglError(null);
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? '#020617' : '#e2e8f0');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    // Theme-adapted studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, isDark ? 0.78 : 0.95);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.15 : 1.25);
    dirLight.position.set(5, 7, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0x10b981, isDark ? 0.5 : 0.35);
    fillLight.position.set(-5, 3, -4);
    scene.add(fillLight);

    const grid = new THREE.GridHelper(
      8,
      16,
      isDark ? 0x065f46 : 0x64748b,
      isDark ? 0x1e293b : 0xcbd5e1,
    );
    grid.position.y = sceneMode === 'pod' ? -0.95 : -0.6;
    scene.add(grid);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    if (sceneMode === 'pod') {
      const profile: THREE.Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const x = (t - 0.5) * 2.8;
        const r = Math.max(0.02, 0.62 * Math.sin(Math.pow(t, 0.62) * Math.PI));
        profile.push(new THREE.Vector2(r, x));
      }
      const shellGeo = new THREE.LatheGeometry(profile, 36);
      shellGeo.rotateZ(-Math.PI / 2);
      const shellMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0xdbeafe : 0xf8fafc,
        metalness: 0.2,
        roughness: 0.28,
      });
      const shellMesh = new THREE.Mesh(shellGeo, shellMat);
      shellMesh.scale.set(1, 0.85, 0.88);
      rootGroup.add(shellMesh);

      const stripeGeo = new THREE.CylinderGeometry(0.495, 0.47, 0.18, 36, 1, true);
      stripeGeo.rotateZ(Math.PI / 2);
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35, side: THREE.DoubleSide });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(0.15, 0, 0);
      stripe.scale.set(1, 0.86, 0.89);
      rootGroup.add(stripe);

      const domeGeo = new THREE.SphereGeometry(0.28, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2);
      domeGeo.rotateZ(-Math.PI / 2);
      const domeMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        metalness: 0.65,
        roughness: 0.12,
        transparent: true,
        opacity: 0.88,
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.set(1.12, -0.04, 0);
      rootGroup.add(dome);

      const nacaMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
      for (const side of [-1, 1]) {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.08), nacaMat);
        intake.position.set(0.45, 0.18, side * 0.46);
        intake.rotation.y = side * 0.18;
        rootGroup.add(intake);

        for (let k = 0; k < 3; k++) {
          const louver = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.06), nacaMat);
          louver.position.set(-0.72 - k * 0.17, 0.15, side * (0.34 - k * 0.05));
          rootGroup.add(louver);
        }
      }

      const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 });
      for (const zOff of [-0.2, 0.2]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.07, 0.07), railMat);
        rail.position.set(0, 0.72, zOff);
        rootGroup.add(rail);
      }
      for (const xOff of [-0.45, 0.45]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.46), railMat);
        strut.position.set(xOff, 0.56, 0);
        rootGroup.add(strut);
      }
    } else {
      const floorMat = new THREE.MeshStandardMaterial({ color: isDark ? 0x1e293b : 0x475569, roughness: 0.9 });
      const floorPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 2.5), floorMat);
      floorPad.position.set(0, -0.58, 0.15);
      rootGroup.add(floorPad);

      const zoneA = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.05, 0.62), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }));
      zoneA.position.set(-0.75, -0.56, 0.95);
      rootGroup.add(zoneA);
      const zoneB = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.05, 0.62), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 }));
      zoneB.position.set(0.75, -0.56, 0.95);
      rootGroup.add(zoneB);

      const legMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 });
      for (const lx of [-1.25, 1.25]) {
        for (const lz of [-0.65, 0.45]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), legMat);
          leg.position.set(lx, -0.1, lz);
          rootGroup.add(leg);
        }
      }
      const tableTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 0.09, 1.35),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 }),
      );
      tableTop.position.set(0, 0.38, -0.1);
      rootGroup.add(tableTop);

      const board = new THREE.Mesh(
        new THREE.BoxGeometry(2.65, 1.15, 0.07),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }),
      );
      board.position.set(0, 1.0, -0.74);
      rootGroup.add(board);

      const shadowColors = [0x10b981, 0x38bdf8, 0xf59e0b, 0x10b981, 0x38bdf8];
      shadowColors.forEach((col, i) => {
        const slot = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.56, 0.04),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }),
        );
        slot.position.set(-0.96 + i * 0.48, 1.02, -0.69);
        rootGroup.add(slot);
      });

      const bay = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 0.34, 0.68),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.3, roughness: 0.45 }),
      );
      bay.position.set(-0.82, 0.59, -0.12);
      rootGroup.add(bay);

      const battMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 });
      for (let b = 0; b < 2; b++) {
        const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.18), battMat);
        pack.position.set(-0.82, 0.82, -0.25 + b * 0.25);
        rootGroup.add(pack);
      }

      const jigBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.12, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }),
      );
      jigBase.position.set(0.62, 0.48, 0.05);
      rootGroup.add(jigBase);
      const clampMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 });
      for (const cx of [0.25, 0.99]) {
        const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), clampMat);
        clamp.position.set(cx, 0.62, 0.05);
        rootGroup.add(clamp);
      }
    }

    const pinMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.5 });
    const pinVectors = activePins.map((p) => {
      const v = new THREE.Vector3(...p.position);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), pinMat);
      dot.position.copy(v);
      rootGroup.add(dot);
      return { id: p.id, vec: v };
    });

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.autoRotate = false;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.theta -= dx * 0.008;
      orbitRef.current.phi = Math.max(0.35, Math.min(Math.PI / 2 + 0.25, orbitRef.current.phi - dy * 0.008));
    };
    const onPointerUp = () => {
      orbitRef.current.isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.autoRotate = false;
      orbitRef.current.radius = Math.max(2.6, Math.min(7.5, orbitRef.current.radius + e.deltaY * 0.003));
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let frameCount = 0;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      if (orbitRef.current.autoRotate) {
        orbitRef.current.theta += 0.0035;
      }
      const { theta, phi, radius } = orbitRef.current;
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi) + 0.35,
        radius * Math.sin(phi) * Math.cos(theta),
      );
      camera.lookAt(0, 0.2, 0);
      renderer.render(scene, camera);

      frameCount++;
      if (frameCount % 4 === 0 && container) {
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 420;
        const projected = pinVectors.map(({ id, vec }) => {
          const p = vec.clone().project(camera);
          return {
            id,
            x: (p.x * 0.5 + 0.5) * w,
            y: (-p.y * 0.5 + 0.5) * h,
            visible: p.z < 1,
          };
        });
        setPinScreenCoords(projected);
      }
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [sceneMode, activePins, isDark]);

  const handleResetCamera = () => {
    orbitRef.current = {
      theta: sceneMode === 'pod' ? 0.65 : 0.55,
      phi: sceneMode === 'pod' ? 1.15 : 1.05,
      radius: sceneMode === 'pod' ? 4.2 : 4.9,
      isDragging: false,
      lastX: 0,
      lastY: 0,
      autoRotate: true,
    };
  };

  return (
    <div className="ag-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Interactive 3D Lab Prototype Showcase (Three.js Procedural Viewer)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Drag to orbit, scroll to zoom, and click any numbered engineering pin to inspect specifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-3d-pod"
            onClick={() => setSceneMode('pod')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              sceneMode === 'pod'
                ? 'bg-emerald-700 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            Concept 2 NACA-Duct Pod (AE)
          </button>
          <button
            type="button"
            id="btn-3d-station"
            onClick={() => setSceneMode('station')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              sceneMode === 'station'
                ? 'bg-emerald-700 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            5S Swap Station Mockup (ISE)
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Reset 3D camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* 3D Canvas Viewport */}
        <div className="relative overflow-hidden rounded-xl border border-slate-300/80 bg-slate-200 dark:border-slate-800 dark:bg-slate-950 lg:col-span-2">
          <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-amber-400/35 bg-slate-950/85 px-2.5 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-sm">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            Conceptual Lab Prototype — Wind-Tunnel &amp; Bench Validation Only (No Outdoor Flights / No CV)
          </div>

          {webglError ? (
            <div className="flex h-[400px] items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-slate-300">
              {webglError}
            </div>
          ) : (
            <div ref={mountRef} className="h-[400px] w-full cursor-grab active:cursor-grabbing" />
          )}

          {!webglError &&
            pinScreenCoords.map((pt, idx) => {
              const pin = activePins.find((p) => p.id === pt.id);
              if (!pin || !pt.visible || pt.x < 16 || pt.y < 36) return null;
              const isSelected = selectedPin.id === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelectedPin(pin)}
                  style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                  className={`absolute z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[11px] font-bold shadow-lg transition ${
                    isSelected
                      ? 'scale-110 bg-emerald-500 text-slate-950 ring-2 ring-white'
                      : 'bg-slate-900/90 text-emerald-300 ring-1 ring-emerald-400/70 hover:bg-emerald-600 hover:text-white'
                  }`}
                  aria-label={`Inspect ${pin.label}`}
                >
                  {idx + 1}
                </button>
              );
            })}
        </div>

        {/* Component Pin Inspector */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div>
            <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <Info className="h-3.5 w-3.5" />
              Component Callout Inspector
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-white p-3.5 dark:bg-slate-900">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{selectedPin.label}</div>
              <div className="mt-1 inline-block rounded bg-emerald-500/15 px-2 py-0.5 font-mono-num text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                {selectedPin.spec}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{selectedPin.detail}</p>
            </div>

            <div className="mt-3 space-y-1.5">
              {activePins.map((pin, idx) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelectedPin(pin)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                    selectedPin.id === pin.id
                      ? 'bg-emerald-700 font-semibold text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                        selectedPin.id === pin.id
                          ? 'bg-white text-emerald-800'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    {pin.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-500">
            Procedural Three.js WebGL — offline-ready, adapts automatically to Dark &amp; Light themes.
          </div>
        </div>
      </div>
    </div>
  );
}
