"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Check,
  Compass,
  Eye,
  Lock,
  Move3d,
  RefreshCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  MatchId,
  ResolvedBracket,
  ResolvedMatchup,
  SeededTeamSlot,
} from "@/lib/nflEngine";
import { NFL_TEAMS } from "@/lib/nflTeams";
import { buildStadiumPark } from "@/lib/three/stadiumBuilder";
import {
  BracketPipeSegment,
  buildBracketPipesOnTurf,
  createHelmetPedestalMesh,
  createLombardiTrophyMesh,
  FIELD_HELMET_SLOTS,
  updateHelmetVisualState,
} from "@/lib/three/helmetAndTrophyBuilder";

export type CameraPresetKey = "ISO" | "TOP" | "AFC" | "SB" | "NFC";

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  ISO: {
    pos: [0, 62, 96],
    target: [0, 1.5, 2],
    label: "🏟️ Isométrica",
  },
  TOP: {
    pos: [0, 118, 18],
    target: [0, 0, 1],
    label: "🦅 Aérea",
  },
  AFC: {
    pos: [-36, 44, 64],
    target: [-35, 1.5, 0],
    label: "🔴 Zona AFC",
  },
  SB: {
    pos: [0, 26, 42],
    target: [0, 6.5, 2],
    label: "🏆 Yarda 50",
  },
  NFC: {
    pos: [36, 44, 64],
    target: [35, 1.5, 0],
    label: "🔵 Zona NFC",
  },
};

const FLOATING_ROUND_BANNERS: {
  id: string;
  title: string;
  sub: string;
  pts: string;
  x: number;
  y: number;
  z: number;
  theme: "AFC" | "NFC" | "SB";
}[] = [
  { id: "afc-wc",   title: "WILD CARD",      sub: "16-18 ENE",   pts: "2 PTS", x: -55.0, y: 9.5,  z: -40.0, theme: "AFC" },
  { id: "afc-div",  title: "DIVISIONAL",     sub: "23-24 ENE",   pts: "3 PTS", x: -35.5, y: 9.5,  z: -40.0, theme: "AFC" },
  { id: "afc-conf", title: "FINAL AFC",      sub: "31 ENE",      pts: "5 PTS", x: -18.0, y: 9.5,  z: -40.0, theme: "AFC" },
  { id: "sb-lxi",   title: "SUPER BOWL LXI", sub: "14 FEB 2027", pts: "8 PTS", x: 0,     y: 12.0, z: -40.0, theme: "SB" },
  { id: "nfc-conf", title: "FINAL NFC",      sub: "31 ENE",      pts: "5 PTS", x: 18.0,  y: 9.5,  z: -40.0, theme: "NFC" },
  { id: "nfc-div",  title: "DIVISIONAL",     sub: "23-24 ENE",   pts: "3 PTS", x: 35.5,  y: 9.5,  z: -40.0, theme: "NFC" },
  { id: "nfc-wc",   title: "WILD CARD",      sub: "16-18 ENE",   pts: "2 PTS", x: 55.0,  y: 9.5,  z: -40.0, theme: "NFC" },
];

const VS_BADGE_COORDS: { id: string; x: number; z: number }[] = [
  { id: "afc-vs-1", x: -50.5, z: -22 },
  { id: "afc-vs-2", x: -50.5, z: 0 },
  { id: "afc-vs-3", x: -50.5, z: 22 },
  { id: "nfc-vs-1", x: 50.5,  z: -22 },
  { id: "nfc-vs-2", x: 50.5,  z: 0 },
  { id: "nfc-vs-3", x: 50.5,  z: 22 },
];

interface Stadium3DViewProps {
  resolved: ResolvedBracket;
  onSelectWinner: (
    matchId: MatchId,
    teamId: string,
    slot: SeededTeamSlot
  ) => void;
  disabled?: boolean;
  externalPreset?: CameraPresetKey | null;
}

interface SparkBurst {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
}

export default function Stadium3DView({
  resolved,
  onSelectWinner,
  disabled = false,
  externalPreset,
}: Stadium3DViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const [activePreset, setActivePreset] = useState<CameraPresetKey>("ISO");
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [hoveredSlotKey, setHoveredSlotKey] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Fast lookup map of all 13 resolved matchups by MatchId
  const matchMap = useMemo(() => {
    const map = new Map<MatchId, ResolvedMatchup>();
    [
      ...resolved.AFC.wildCard,
      ...resolved.NFC.wildCard,
      ...resolved.AFC.divisional,
      ...resolved.NFC.divisional,
      resolved.AFC.conferenceFinal,
      resolved.NFC.conferenceFinal,
      resolved.superBowl,
    ].forEach((m) => map.set(m.id, m));
    return map;
  }, [resolved]);

  // Keep latest callbacks/data in refs so Three.js event loop never goes stale or restarts!
  const matchMapRef = useRef(matchMap);
  matchMapRef.current = matchMap;

  const onSelectRef = useRef(onSelectWinner);
  onSelectRef.current = onSelectWinner;

  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  const autoOrbitRef = useRef(autoOrbit);
  autoOrbitRef.current = autoOrbit;

  // DOM refs for 60fps 3D -> 2D projected nameplates, banners, and VS markers (zero React re-render per frame!)
  const labelElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const bannerElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const vsElsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  // Scene internal refs for reactive updates when picks change
  const sceneCtxRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    helmets: Map<string, ReturnType<typeof createHelmetPedestalMesh>>;
    pipes: BracketPipeSegment[];
    lombardi: ReturnType<typeof createLombardiTrophyMesh>;
    targetCamPos: THREE.Vector3 | null;
    targetLookAt: THREE.Vector3 | null;
    spawnBurst: (x: number, z: number, colorHex: string) => void;
  } | null>(null);

  const flyToPreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    const p = CAMERA_PRESETS[key];
    const isPortrait =
      (canvasWrapRef.current?.clientWidth || 1000) <
      (canvasWrapRef.current?.clientHeight || 700);
    const distScale = isPortrait && (key === "ISO" || key === "TOP") ? 1.55 : 1;
    ctx.targetCamPos = new THREE.Vector3(
      p.pos[0],
      p.pos[1] * distScale,
      p.pos[2] * distScale
    );
    ctx.targetLookAt = new THREE.Vector3(...p.target);
  };

  useEffect(() => {
    if (externalPreset) {
      flyToPreset(externalPreset);
    }
  }, [externalPreset]);

  const handleZoomStep = (factor: number) => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    const offset = ctx.camera.position.clone().sub(ctx.controls.target);
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 30, 170);
    offset.setLength(nextLen);
    ctx.targetCamPos = ctx.controls.target.clone().add(offset);
    ctx.targetLookAt = ctx.controls.target.clone();
  };

  const triggerSlotSelection = (slotKey: string) => {
    if (disabledRef.current) return;
    const desc = FIELD_HELMET_SLOTS.find((s) => s.slotKey === slotKey);
    if (!desc) return;
    const match = matchMapRef.current.get(desc.matchId);
    if (!match || !match.isReady) return;
    const teamSlot =
      desc.positionType === "top" ? match.topTeam : match.bottomTeam;
    if (!teamSlot) return;

    const team = NFL_TEAMS[teamSlot.teamId];
    sceneCtxRef.current?.spawnBurst(
      desc.x,
      desc.z,
      team?.primary || "#FBBF24"
    );
    onSelectRef.current(desc.matchId, teamSlot.teamId, teamSlot);
  };

  // ================= INITIALIZE THREE.JS STADIUM PARK SCENE =================
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return;

    const width = wrap.clientWidth || window.innerWidth || 360;
    const height = wrap.clientHeight || 600;
    const isMobile =
      width < 820 ||
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || "");
    const isPortrait = width < height;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04070f);
    scene.fog = new THREE.FogExp2(0x04070f, 0.0028);

    const camera = new THREE.PerspectiveCamera(
      isPortrait ? 46 : 40,
      width / height,
      1,
      620
    );
    const initMult = isPortrait ? 1.55 : 1;
    camera.position.set(
      CAMERA_PRESETS.ISO.pos[0],
      CAMERA_PRESETS.ISO.pos[1] * initMult,
      CAMERA_PRESETS.ISO.pos[2] * initMult
    );

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: isMobile ? "default" : "high-performance",
      });
    } catch (err) {
      console.error("WebGL initialization failed:", err);
      setWebglError(
        "Tu navegador móvil bloqueó WebGL. Puedes usar el botón 'Tarjetas 2D' arriba."
      );
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.touchAction = "none";
    wrap.innerHTML = "";
    wrap.appendChild(renderer.domElement);

    // PBR Studio Environment Reflections (wrapped safely for mobile GPUs)
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;
    try {
      pmrem = new THREE.PMREMGenerator(renderer);
      envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
    } catch {
      // Mobile fallback relies on hemisphere + stadium point lights
    }

    // OrbitControls for 360° stadium park rotation, tilt, pan & zoom!
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.ISO.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = isMobile ? 0.65 : 0.78;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.75;
    controls.minDistance = 24;
    controls.maxDistance = 245;
    controls.maxPolarAngle = Math.PI * 0.468; // Never dip below ground level!
    controls.minPolarAngle = 0.12;
    controls.update();

    // Cancel preset lerp immediately if user grabs the camera manually
    const cancelPresetOnUserDrag = () => {
      if (sceneCtxRef.current) {
        sceneCtxRef.current.targetCamPos = null;
        sceneCtxRef.current.targetLookAt = null;
      }
    };
    controls.addEventListener("start", cancelPresetOnUserDrag);

    // Dramatic NFL Night Stadium Lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x14532d, 0.85);
    scene.add(hemi);

    // Overhead Stadium Key Sun/Rig Light casting crisp shadows onto the grass
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.95);
    keyLight.position.set(18, 88, 52);
    keyLight.castShadow = true;
    const shadowRes = isMobile ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.left = -90;
    keyLight.shadow.camera.right = 90;
    keyLight.shadow.camera.top = 55;
    keyLight.shadow.camera.bottom = -55;
    keyLight.shadow.camera.near = 15;
    keyLight.shadow.camera.far = 210;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    // Red AFC Stadium Rim Light (left) & Blue NFC Stadium Rim Light (right) + Golden 50-yd Trophy Spot
    const afcLight = new THREE.PointLight(0xff3b3b, 1400, 145, 1.6);
    afcLight.position.set(-78, 36, -15);
    scene.add(afcLight);

    const nfcLight = new THREE.PointLight(0x3b82f6, 1400, 145, 1.6);
    nfcLight.position.set(78, 36, -15);
    scene.add(nfcLight);

    const trophySpot = new THREE.SpotLight(0xfde047, 2200, 95, Math.PI / 5, 0.55, 1.4);
    trophySpot.position.set(0, 46, 14);
    trophySpot.target.position.set(0, 4, 0);
    scene.add(trophySpot);
    scene.add(trophySpot.target);

    // 1. Build Stadium Park, 100-yd Turf, Endzones, Goalposts, Grandstands & Floodlights
    const park = buildStadiumPark(scene, isMobile);

    // 2. Build 3D Glowing Golden Bracket Pipes on the Grass
    const pipes = buildBracketPipesOnTurf(scene);

    // 3. Build Centerpiece 3D Vince Lombardi Trophy at 50-Yard Line
    const lombardi = createLombardiTrophyMesh();
    scene.add(lombardi.trophyGroup);

    // 4. Build All 26 3D Helmet + Pedestal Rigs on the Field
    const helmets = new Map<string, ReturnType<typeof createHelmetPedestalMesh>>();
    const hitProxies: THREE.Object3D[] = [];

    FIELD_HELMET_SLOTS.forEach((desc) => {
      const h = createHelmetPedestalMesh(desc.slotKey, desc.facing);
      h.root.position.set(desc.x, 0, desc.z);
      scene.add(h.root);
      helmets.set(desc.slotKey, h);
      hitProxies.push(h.hitProxy);
    });

    // 5. 3D Particle Celebration Bursts System
    const activeBursts: SparkBurst[] = [];
    const spawnBurst = (x: number, z: number, colorHex: string) => {
      const count = 42;
      const positions = new Float32Array(count * 3);
      const velocities = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = x;
        positions[i * 3 + 1] = 2.4;
        positions[i * 3 + 2] = z;

        const theta = Math.random() * Math.PI * 2;
        const speed = 6 + Math.random() * 14;
        velocities[i * 3] = Math.cos(theta) * speed;
        velocities[i * 3 + 1] = 10 + Math.random() * 16;
        velocities[i * 3 + 2] = Math.sin(theta) * speed;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: new THREE.Color(colorHex),
        size: 1.15,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      scene.add(pts);
      activeBursts.push({ points: pts, velocities, age: 0 });
    };

    sceneCtxRef.current = {
      scene,
      camera,
      controls,
      helmets,
      pipes,
      lombardi,
      targetCamPos: null,
      targetLookAt: null,
      spawnBurst,
    };

    // Raycasting for 3D Hover & Click on Helmets/Pedestals (distinguishing click vs orbit drag!)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let currentHoverKey: string | null = null;

    const getHitSlotKey = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      return hits.length > 0 ? (hits[0].object.userData?.slotKey as string) : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const key = getHitSlotKey(e.clientX, e.clientY);
      if (key !== currentHoverKey) {
        currentHoverKey = key;
        setHoveredSlotKey(key);
        if (key && !disabledRef.current) {
          const desc = FIELD_HELMET_SLOTS.find((s) => s.slotKey === key);
          const m = desc ? matchMapRef.current.get(desc.matchId) : null;
          const slot =
            m && desc
              ? desc.positionType === "top"
                ? m.topTeam
                : m.bottomTeam
              : null;
          renderer.domElement.style.cursor =
            m?.isReady && slot ? "pointer" : "grab";
        } else {
          renderer.domElement.style.cursor = "grab";
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return; // Was a camera orbit drag, not a click!
      const key = getHitSlotKey(e.clientX, e.clientY);
      if (key) {
        triggerSlotSelection(key);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // ResizeObserver so canvas & HUD projections stay pixel-accurate (including phone portrait <-> landscape rotation!)
    const ro = new ResizeObserver(() => {
      if (!wrap) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w > 0 && h > 0) {
        camera.fov = w < h ? 46 : 40;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(wrap);

    // Main 60fps Animation & 3D->2D HUD Projection Loop (using performance.now() instead of deprecated THREE.Clock)
    let prevTime = performance.now();
    const startTime = prevTime;
    const projVec = new THREE.Vector3();
    let rafId = 0;

    const projectToDOM = (
      el: HTMLDivElement | undefined,
      wx: number,
      wy: number,
      wz: number,
      w: number,
      h: number,
      scaleByDist = false,
      anchorBelow = false
    ) => {
      if (!el) return;
      projVec.set(wx, wy, wz);
      const dist = camera.position.distanceTo(projVec);
      projVec.project(camera);

      if (projVec.z > 1 || projVec.z < -1) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }

      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      const mobileUiScale = w < 640 ? 0.76 : 1;
      const scale =
        (scaleByDist
          ? THREE.MathUtils.clamp(98 / Math.max(dist, 36), 0.68, 1.24)
          : 1) * mobileUiScale;

      el.style.opacity = "1";
      el.style.pointerEvents = anchorBelow ? "auto" : "";
      const yAnchor = anchorBelow ? "10px" : "-50%";
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(
        1
      )}px, 0) translate(-50%, ${yAnchor}) scale(${scale.toFixed(3)})`;
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      const ctx = sceneCtxRef.current;
      if (ctx?.targetCamPos && ctx?.targetLookAt) {
        camera.position.lerp(ctx.targetCamPos, 0.09);
        controls.target.lerp(ctx.targetLookAt, 0.09);
        if (
          camera.position.distanceTo(ctx.targetCamPos) < 0.25 &&
          controls.target.distanceTo(ctx.targetLookAt) < 0.25
        ) {
          ctx.targetCamPos = null;
          ctx.targetLookAt = null;
        }
      }

      controls.autoRotate = autoOrbitRef.current;
      controls.autoRotateSpeed = 0.9;
      controls.update();

      // Subtle Lombardi Trophy football gleam & aura pulse
      lombardi.footballGroup.position.y = 17.2 + Math.sin(elapsed * 2.0) * 0.22;
      lombardi.auraRingMat.opacity = 0.35 + Math.sin(elapsed * 3.0) * 0.14;

      // Smoothly animate 3D helmets (selected winners float higher & bob!)
      const mm = matchMapRef.current;
      FIELD_HELMET_SLOTS.forEach((desc, idx) => {
        const h = helmets.get(desc.slotKey);
        if (!h) return;
        const m = mm.get(desc.matchId);
        const slot =
          m && (desc.positionType === "top" ? m.topTeam : m.bottomTeam);
        const isWinner = Boolean(slot && m?.winnerId === slot.teamId);
        const isDefeated = Boolean(
          slot && m?.winnerId && m.winnerId !== slot.teamId
        );

        const targetY = isWinner
          ? 3.75 + Math.sin(elapsed * 3.2 + idx) * 0.22
          : isDefeated
          ? 2.45
          : 2.85 + Math.sin(elapsed * 1.8 + idx) * 0.08;

        h.helmetRig.position.y = THREE.MathUtils.lerp(
          h.helmetRig.position.y,
          targetY,
          0.12
        );

        const targetScale = isWinner ? 1.13 : isDefeated ? 0.91 : 1.0;
        const s = THREE.MathUtils.lerp(h.helmetRig.scale.x, targetScale, 0.12);
        h.helmetRig.scale.setScalar(s);
      });

      // Update active 3D spark bursts
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.age += dt;
        const posAttr = b.points.geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let p = 0; p < arr.length / 3; p++) {
          arr[p * 3] += b.velocities[p * 3] * dt;
          arr[p * 3 + 1] += b.velocities[p * 3 + 1] * dt;
          arr[p * 3 + 2] += b.velocities[p * 3 + 2] * dt;
          b.velocities[p * 3 + 1] -= 26 * dt; // gravity
        }
        posAttr.needsUpdate = true;
        const mat = b.points.material as THREE.PointsMaterial;
        mat.opacity = Math.max(0, 1 - b.age / 0.95);

        if (b.age >= 0.95) {
          scene.remove(b.points);
          b.points.geometry.dispose();
          mat.dispose();
          activeBursts.splice(i, 1);
        }
      }

      renderer.render(scene, camera);

      // Project 3D Nameplates, Round Headers & VS Badges directly onto HUD overlay
      const cw = wrap.clientWidth;
      const ch = wrap.clientHeight;

      FIELD_HELMET_SLOTS.forEach((desc) => {
        const el = labelElsRef.current.get(desc.slotKey);
        projectToDOM(el, desc.x, 0.25, desc.z, cw, ch, true, true);
      });

      FLOATING_ROUND_BANNERS.forEach((b) => {
        const el = bannerElsRef.current.get(b.id);
        projectToDOM(el, b.x, b.y, b.z, cw, ch, true);
      });

      VS_BADGE_COORDS.forEach((v) => {
        const el = vsElsRef.current.get(v.id);
        projectToDOM(el, v.x, 2.2, v.z, cw, ch, true);
      });
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener("start", cancelPresetOnUserDrag);
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      park.dispose();
      pmrem?.dispose();
      envTex?.dispose();
      renderer.dispose();
      sceneCtxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ================= SYNC NFL BRACKET STATE TO 3D MESHES & GOLDEN PIPES =================
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;

    // 1. Update every 3D helmet's team colors, side logo decals, and pedestal ring state
    FIELD_HELMET_SLOTS.forEach((desc) => {
      const meshItem = ctx.helmets.get(desc.slotKey);
      if (!meshItem) return;

      const match = matchMap.get(desc.matchId);
      const slot =
        match &&
        (desc.positionType === "top" ? match.topTeam : match.bottomTeam);

      const isSelected = Boolean(slot && match?.winnerId === slot.teamId);
      const isDefeated = Boolean(
        slot && match?.winnerId && match.winnerId !== slot.teamId
      );
      const isInteractive = Boolean(slot && match?.isReady && !disabled);

      updateHelmetVisualState(meshItem, slot?.teamId, {
        isSelected,
        isDefeated,
        isHover: hoveredSlotKey === desc.slotKey,
        isInteractive,
      });
    });

    // 2. Light up 3D Golden Bracket Pipes across the grass where picks have been made!
    ctx.pipes.forEach((pipe) => {
      const isLit = pipe.activeWhenAnyPicked.every((mId) =>
        Boolean(matchMap.get(mId)?.winnerId)
      );
      pipe.mat.color.set(isLit ? 0xfef08a : 0xd97706);
      pipe.mat.emissive.set(isLit ? 0xfbbf24 : 0x92400e);
      pipe.mat.emissiveIntensity = isLit ? 1.85 : 0.45;
      pipe.glowMat.opacity = isLit ? 0.58 : 0.18;
    });

    // 3. Tint Lombardi Trophy pedestal band when Super Bowl LXI Champion is crowned!
    const champId = resolved.superBowl.winnerId;
    const champTeam = champId ? NFL_TEAMS[champId] : null;
    if (champTeam) {
      ctx.lombardi.auraRingMat.color.set(champTeam.primary);
      ctx.lombardi.baseGlowMat.color.set(champTeam.primary);
      ctx.lombardi.baseGlowMat.emissive.set(champTeam.primary);
      ctx.lombardi.baseGlowMat.emissiveIntensity = 0.85;
    } else {
      ctx.lombardi.auraRingMat.color.set(0xfbbf24);
      ctx.lombardi.baseGlowMat.color.set(0xd97706);
      ctx.lombardi.baseGlowMat.emissive.set(0xb45309);
      ctx.lombardi.baseGlowMat.emissiveIntensity = 0.45;
    }
  }, [matchMap, resolved, hoveredSlotKey, disabled]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[640px] sm:h-[710px] xl:h-[760px] rounded-3xl border border-amber-400/30 bg-slate-950 overflow-hidden shadow-[0_25px_75px_rgba(0,0,0,0.9)] select-none"
    >
      {/* WebGL Three.js 3D Stadium Park Canvas */}
      <div
        ref={canvasWrapRef}
        className="absolute inset-0 w-full h-full touch-none"
      />

      {webglError && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-slate-950/90 text-center">
          <p className="text-sm font-bold text-amber-200 max-w-sm">
            {webglError}
          </p>
        </div>
      )}

      {/* ================= 3D-PROJECTED FLOATING STADIUM ROUND BANNERS ================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {FLOATING_ROUND_BANNERS.map((b) => {
          const themeClasses =
            b.theme === "AFC"
              ? "from-red-700/95 via-red-600/95 to-red-900/95 border-red-400/80 text-white shadow-[0_0_20px_rgba(239,68,68,0.45)]"
              : b.theme === "NFC"
              ? "from-blue-700/95 via-blue-600/95 to-blue-900/95 border-blue-400/80 text-white shadow-[0_0_20px_rgba(59,130,246,0.45)]"
              : "from-amber-400 via-yellow-400 to-amber-600 border-yellow-100 text-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.7)]";

          return (
            <div
              key={b.id}
              ref={(el) => {
                if (el) bannerElsRef.current.set(b.id, el);
                else bannerElsRef.current.delete(b.id);
              }}
              className="absolute top-0 left-0 will-change-transform opacity-0"
            >
              <div
                className={`px-3 py-1 rounded-lg border bg-gradient-to-b text-center -skew-x-6 backdrop-blur-sm ${themeClasses}`}
              >
                <div className="skew-x-6">
                  <div className="text-[11px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap leading-tight">
                    {b.title}
                  </div>
                </div>
              </div>
              <div className="mx-1.5 px-2 py-0.5 rounded-b-md bg-slate-950/90 border-x border-b border-white/25 flex items-center justify-between gap-2 text-[9px] font-extrabold uppercase tracking-wider text-slate-200 whitespace-nowrap">
                <span>{b.sub}</span>
                <span className="text-amber-300">{b.pts}</span>
              </div>
            </div>
          );
        })}

        {/* Wild Card "VS" Markers on the Field */}
        {VS_BADGE_COORDS.map((v) => (
          <div
            key={v.id}
            ref={(el) => {
              if (el) vsElsRef.current.set(v.id, el);
              else vsElsRef.current.delete(v.id);
            }}
            className="absolute top-0 left-0 will-change-transform opacity-0"
          >
            <span className="px-1.5 py-0.5 rounded-full bg-slate-950/90 border border-amber-400/50 text-[10px] font-black tracking-widest text-amber-300 shadow-lg">
              VS
            </span>
          </div>
        ))}

        {/* ================= 3D-PROJECTED INTERACTIVE HELMET NAMEPLATES ================= */}
        {FIELD_HELMET_SLOTS.map((desc) => {
          const match = matchMap.get(desc.matchId);
          const slot =
            match &&
            (desc.positionType === "top" ? match.topTeam : match.bottomTeam);
          const team = slot ? NFL_TEAMS[slot.teamId] : null;
          const isWinner = Boolean(slot && match?.winnerId === slot.teamId);
          const isDefeated = Boolean(
            slot && match?.winnerId && match.winnerId !== slot.teamId
          );
          const canPick = Boolean(slot && match?.isReady && !disabled);
          const isHovered = hoveredSlotKey === desc.slotKey;

          return (
            <div
              key={desc.slotKey}
              ref={(el) => {
                if (el) labelElsRef.current.set(desc.slotKey, el);
                else labelElsRef.current.delete(desc.slotKey);
              }}
              className="absolute top-0 left-0 will-change-transform opacity-0 pointer-events-auto"
            >
              <button
                type="button"
                disabled={!canPick}
                onMouseEnter={() => setHoveredSlotKey(desc.slotKey)}
                onMouseLeave={() =>
                  setHoveredSlotKey((prev) =>
                    prev === desc.slotKey ? null : prev
                  )
                }
                onClick={(e) => {
                  e.stopPropagation();
                  triggerSlotSelection(desc.slotKey);
                }}
                className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] sm:text-[11px] font-black uppercase tracking-wide whitespace-nowrap transition-all duration-150 shadow-[0_6px_14px_rgba(0,0,0,0.85)] ${
                  isWinner
                    ? "bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 border-white scale-105 shadow-[0_0_20px_rgba(251,191,36,0.9)] cursor-pointer"
                    : canPick
                    ? isHovered
                      ? "bg-slate-900 text-amber-200 border-amber-300 scale-105 shadow-[0_0_16px_rgba(56,189,248,0.6)] cursor-pointer"
                      : "bg-slate-950/92 hover:bg-slate-900 text-white border-amber-400/55 hover:border-amber-300 cursor-pointer"
                    : slot
                    ? "bg-slate-950/88 text-amber-100 border-amber-400/40 cursor-default"
                    : "bg-slate-950/65 text-slate-400 border-white/15 cursor-default"
                } ${isDefeated ? "opacity-50 hover:opacity-95" : ""}`}
              >
                {team && slot ? (
                  <>
                    <span
                      className={`px-1 rounded text-[9px] font-black ${
                        isWinner
                          ? "bg-slate-950 text-amber-300"
                          : "bg-white/15 text-amber-300"
                      }`}
                    >
                      #{slot.seed}
                    </span>
                    <span>{team.name}</span>
                    {slot.isBye && (
                      <span
                        className={`text-[8px] px-1 rounded ${
                          isWinner
                            ? "bg-slate-900/20 text-slate-950"
                            : "bg-amber-400/20 text-amber-200"
                        }`}
                      >
                        • BYE
                      </span>
                    )}
                    {isWinner ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : !match?.isReady ? (
                      <Lock className="w-2.5 h-2.5 opacity-70" />
                    ) : null}
                  </>
                ) : (
                  <span className="text-[9px] text-slate-400 font-bold">
                    {match?.round === "DIV" ? "Re-Seed WC" : "Por Definir"}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* ================= TOP-LEFT CAMERA PRESETS & ROTATION CONTROLS HUD ================= */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-slate-950/85 border border-white/15 rounded-2xl p-1.5 backdrop-blur-md shadow-xl">
          <span className="hidden sm:inline-flex items-center gap-1 px-2 text-[10px] font-black uppercase tracking-wider text-amber-300">
            <Compass className="w-3.5 h-3.5" />
            Cámara 3D:
          </span>
          {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => flyToPreset(key)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black uppercase tracking-wide transition cursor-pointer ${
                activePreset === key
                  ? "bg-amber-400 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.5)]"
                  : "bg-white/5 hover:bg-white/15 text-slate-200"
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Right Zoom + Auto-Orbit Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-950/85 border border-white/15 rounded-2xl p-1.5 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase transition cursor-pointer ${
              autoOrbit
                ? "bg-emerald-400 text-slate-950"
                : "bg-white/5 hover:bg-white/15 text-slate-200"
            }`}
            title="Rotar automáticamente alrededor del parque"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${autoOrbit ? "animate-spin" : ""}`}
            />
            <span className="hidden md:inline">Auto-Giro</span>
          </button>

          <button
            type="button"
            onClick={() => handleZoomStep(0.82)}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 cursor-pointer"
            aria-label="Acercar cámara"
            title="Acercar (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(1.22)}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 cursor-pointer"
            aria-label="Alejar cámara"
            title="Alejar (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ================= BOTTOM 3D NAVIGATION & RE-SEEDING HINT BAR ================= */}
      <div className="pointer-events-none absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-white/15 text-[11px] text-slate-200 font-semibold backdrop-blur-md">
          <Move3d className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>
            Arrastra para <strong>rotar el parque 360°</strong> • Rueda/Pinza para{" "}
            <strong>zoom</strong> • Toca cualquier <strong>casco 3D o placa</strong> para elegir ganador
          </span>
        </div>

        <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-amber-400/30 text-[11px] italic text-amber-200/90 backdrop-blur-md">
          <Eye className="w-3.5 h-3.5 text-amber-400" />
          <span>
            Los cruces divisionales se reordenan tras Wild Card (#1 vs peor seed vivo).
          </span>
        </div>
      </div>
    </div>
  );
}
