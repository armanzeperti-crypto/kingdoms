import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Compass,
  Crown,
  HeartPulse,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  Swords,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BuildingId,
  BUILDINGS,
  EraId,
  INNER_BUILDING_IDS,
  OUTER_BUILDING_IDS,
  SeasonId,
} from '../data/gameConfig';
import {
  formatDuration,
  GameState,
  getCurrentSeason,
  getDayNightStatus,
  getTotalWoundedCount,
} from '../engine/gameEngine';
import { createSkyEnvironmentMap, createWorldTextures } from '../three/proceduralTextures';
import { createWorldEnvironment3D, TorchNode3D } from '../three/worldEnvironment3D';
import {
  AnimatedProp3D,
  BuiltBuilding3D,
  createBuilding3D,
  createScaffolding3D,
} from '../three/buildingFactory3D';
import {
  AnimatedHuman3D,
  createArticulatedHuman3D,
  createLivingVillagePopulation3D,
  updateAnimatedHumans3D,
} from '../three/livingHumans3D';
import { BUILDING_SLOTS_3D } from '../three/worldLayout3D';

interface CastleViewProps {
  state: GameState;
  onSelectBuilding: (id: BuildingId) => void;
  onInspectRaid: () => void;
}

const ALL_SLOTS: BuildingId[] = [...INNER_BUILDING_IDS, ...OUTER_BUILDING_IDS];
const BARRACKS_IDS: ('infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop')[] = [
  'infantry_barracks',
  'archery_range',
  'stables',
  'siege_workshop',
];

const MIN_DIST = 26;
const MAX_DIST = 128;
const DRAG_DEADZONE_PX = 8;

const ERA_PILL_STYLES: Record<EraId, string> = {
  1: 'bg-amber-700 text-amber-50 border-amber-400',
  2: 'bg-gold-600 text-obsidian-950 border-gold-300',
  3: 'bg-crimson-600 text-white border-gold-300',
  4: 'bg-lapis-500 text-white border-sky-300',
};

const SEASON_DAY_SKY: Record<
  SeasonId,
  { sky: number; sun: number; sunIntensity: number; hemiGround: number; terrainTint: number }
> = {
  spring: { sky: 0x99bfd8, sun: 0xfff0cc, sunIntensity: 2.15, hemiGround: 0x4f6137, terrainTint: 0xffffff },
  summer: { sky: 0xaacde0, sun: 0xffe4a8, sunIntensity: 2.35, hemiGround: 0x626639, terrainTint: 0xfff5dc },
  autumn: { sky: 0xc2aa8e, sun: 0xffc98a, sunIntensity: 1.98, hemiGround: 0x6b5638, terrainTint: 0xf4dec0 },
  winter: { sky: 0xaabed0, sun: 0xdce8fa, sunIntensity: 1.78, hemiGround: 0x66707a, terrainTint: 0xdce8f2 },
};

export const CastleView: React.FC<CastleViewProps> = ({
  state,
  onSelectBuilding,
  onInspectRaid,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Partial<Record<BuildingId, HTMLDivElement | null>>>({});
  const badgeRefs = useRef<Partial<Record<BuildingId, HTMLDivElement | null>>>({});

  const [cameraMode, setCameraMode] = useState<'castle' | 'valley'>('castle');
  const [hoveredId, setHoveredId] = useState<BuildingId | null>(null);

  // Live refs read by Three.js animation loop without re-creating WebGL context
  const onSelectRef = useRef(onSelectBuilding);
  onSelectRef.current = onSelectBuilding;

  const seasonId = getCurrentSeason(state);
  const dayNight = getDayNightStatus(state);
  const totalWounded = getTotalWoundedCount(state);

  const envMoodRef = useRef<{
    season: SeasonId;
    phase: 'day' | 'night';
    cyclePos: number;
    dayDurationSec: number;
    nightDurationSec: number;
    sunArcProgress: number;
    sunElevation: number;
    twilightFactor: number;
    nightFactor: number;
    syncedAtMs: number;
  }>({
    season: seasonId,
    phase: dayNight.phase,
    cyclePos: dayNight.cyclePos,
    dayDurationSec: dayNight.dayDurationSec,
    nightDurationSec: dayNight.nightDurationSec,
    sunArcProgress: dayNight.sunArcProgress,
    sunElevation: dayNight.sunElevation,
    twilightFactor: dayNight.twilightFactor,
    nightFactor: dayNight.nightFactor,
    syncedAtMs: performance.now(),
  });
  envMoodRef.current = {
    season: seasonId,
    phase: dayNight.phase,
    cyclePos: dayNight.cyclePos,
    dayDurationSec: dayNight.dayDurationSec,
    nightDurationSec: dayNight.nightDurationSec,
    sunArcProgress: dayNight.sunArcProgress,
    sunElevation: dayNight.sunElevation,
    twilightFactor: dayNight.twilightFactor,
    nightFactor: dayNight.nightFactor,
    syncedAtMs: performance.now(),
  };

  // Camera state ref (damped target + current for silky 60fps Rise of Kingdoms camera feel)
  const camCtrlRef = useRef({
    targetX: 0,
    targetZ: 2,
    curX: 0,
    curZ: 2,
    targetDist: 62,
    curDist: 62,
    azimuth: Math.PI * 0.22, // Classic 3/4 isometric Rise of Kingdoms viewing angle!
    setPreset: (_dist: number, _x: number, _z: number) => {},
    zoomByFactor: (_factor: number) => {},
  });

  // Scene dynamic handles ref so Era / BuildQueue / Commander changes sync seamlessly into the live 3D scene
  const sceneApiRef = useRef<{
    rebuildBuildings: (era: EraId, citadelLv: number) => void;
    syncScaffolding: (buildingIds: BuildingId[]) => void;
    syncPopulation: (era: EraId, hasAtk: boolean, hasDef: boolean) => void;
  } | null>(null);

  // Mount Three.js WebGL Engine once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const initialSky = new THREE.Color(SEASON_DAY_SKY.spring.sky);
    scene.background = initialSky.clone();
    scene.fog = new THREE.FogExp2(initialSky.getHex(), 0.0044);

    const camera = new THREE.PerspectiveCamera(40, width / height, 1, 380);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // ===== REALISTIC PBR SKY ENVIRONMENT MAP (PMREM IBL REFLECTIONS) =====
    const skyEnv = createSkyEnvironmentMap(renderer);
    scene.environment = skyEnv.texture;
    scene.environmentIntensity = 0.88;

    // ===== CINEMATIC SOLAR & LUNAR LIGHTING + HIGH-RES PCF SOFT SHADOWS + HEMISPHERE BOUNCE =====
    const hemiLight = new THREE.HemisphereLight(0xf6ecd8, 0x4c5d36, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff0cc, 2.15);
    sunLight.position.set(-55, 78, 45);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.radius = 2.8;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 230;
    sunLight.shadow.camera.left = -84;
    sunLight.shadow.camera.right = 84;
    sunLight.shadow.camera.top = 74;
    sunLight.shadow.camera.bottom = -74;
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.normalBias = 0.035;
    scene.add(sunLight);

    // Dedicated silver-blue Moonlight so Sunset->Night->Sunrise transitions smoothly with ZERO shadow snap!
    const moonLight = new THREE.DirectionalLight(0x7aa4e6, 0.0);
    moonLight.position.set(52, 64, -36);
    scene.add(moonLight);

    // Subtle cool sky rim fill light from opposite horizon for crisp Age of Empires Mobile depth
    const fillLight = new THREE.DirectionalLight(0x9ec5e8, 0.34);
    fillLight.position.set(60, 35, -50);
    scene.add(fillLight);

    // ===== BUILD PBR TEXTURES & 3D PERSIAN HIGHLAND VALLEY =====
    const textures = createWorldTextures();
    const env = createWorldEnvironment3D(state.era, textures);
    scene.add(env.root);

    // Dynamic Building, Scaffolding & Living Humans Containers
    const buildingsRoot = new THREE.Group();
    const scaffoldingRoot = new THREE.Group();
    const populationRoot = new THREE.Group();
    scene.add(buildingsRoot, scaffoldingRoot, populationRoot);

    let builtBuildings: Partial<Record<BuildingId, BuiltBuilding3D>> = {};
    let buildingPropsAnim: AnimatedProp3D[] = [];
    let buildingTorches: TorchNode3D[] = [];
    let activeHumans: AnimatedHuman3D[] = [];
    let builderHumans: AnimatedHuman3D[] = [];
    let currentHovered: BuildingId | null = null;

    const rebuildBuildings = (era: EraId, citadelLv: number) => {
      env.rebuildWallsForEra(era);
      while (buildingsRoot.children.length > 0) {
        buildingsRoot.remove(buildingsRoot.children[0]);
      }
      builtBuildings = {};
      buildingPropsAnim = [];
      buildingTorches = [];

      for (const id of ALL_SLOTS) {
        const slot = BUILDING_SLOTS_3D[id];
        const locked = citadelLv < BUILDINGS[id].unlockCitadelLevel;
        const built = createBuilding3D(id, era, textures, locked);
        built.group.position.set(slot.x, 0, slot.z);
        built.group.rotation.y = slot.rotY;
        buildingsRoot.add(built.group);
        builtBuildings[id] = built;
        buildingPropsAnim.push(...built.animatedProps);
        buildingTorches.push(...built.torches);
      }
    };

    const syncScaffolding = (buildingIds: BuildingId[]) => {
      while (scaffoldingRoot.children.length > 0) {
        scaffoldingRoot.remove(scaffoldingRoot.children[0]);
      }
      builderHumans = [];
      for (const id of buildingIds) {
        const slot = BUILDING_SLOTS_3D[id];
        const r = id === 'citadel' ? 6.0 : 4.5;
        const h = id === 'citadel' ? 8.2 : 5.4;
        const scaff = createScaffolding3D(r, h);
        scaff.position.set(slot.x, 0, slot.z);
        scaff.rotation.y = slot.rotY;
        scaffoldingRoot.add(scaff);

        // Add animated 3D builder hammering right beside the scaffolding!
        const builder = createArticulatedHuman3D('builder');
        builder.root.position.set(slot.x + r * 0.72, 0.12, slot.z + r * 0.78);
        builder.root.rotation.y = -Math.PI * 0.75;
        scaffoldingRoot.add(builder.root);
        builderHumans.push(builder);
      }
    };

    const syncPopulation = (era: EraId, hasAtk: boolean, hasDef: boolean) => {
      while (populationRoot.children.length > 0) {
        populationRoot.remove(populationRoot.children[0]);
      }
      const pop = createLivingVillagePopulation3D(era, hasAtk, hasDef);
      populationRoot.add(pop.group);
      activeHumans = pop.humans;
    };

    rebuildBuildings(state.era, state.buildings.citadel);
    syncScaffolding(state.buildQueues.map((q) => q.buildingId));
    syncPopulation(state.era, Boolean(state.attackCommanderId), Boolean(state.defenseCommanderId));
    sceneApiRef.current = { rebuildBuildings, syncScaffolding, syncPopulation };

    // ===== RISE OF KINGDOMS CAMERA MATH + DYNAMIC TILT + GROUND RAYCAST PAN =====
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const tmpVec = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    const clampTarget = (x: number, z: number) => ({
      x: Math.max(-62, Math.min(62, x)),
      z: Math.max(-30, Math.min(54, z)),
    });

    const updateCameraTransform = (cx: number, cz: number, dist: number) => {
      // Dynamic Camera Tilt (Rise of Kingdoms signature depth!):
      // Close zoom (26m) -> dramatic 31 deg hero pitch; Far zoom (128m) -> crisp 58 deg valley overview!
      const u = THREE.MathUtils.clamp((dist - MIN_DIST) / (MAX_DIST - MIN_DIST), 0, 1);
      const pitchDeg = 31 + u * 27;
      const pitch = THREE.MathUtils.degToRad(pitchDeg);
      const az = camCtrlRef.current.azimuth;

      const horiz = dist * Math.cos(pitch);
      const camY = dist * Math.sin(pitch);
      const camX = cx + horiz * Math.sin(az);
      const camZ = cz + horiz * Math.cos(az);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(cx, 0.8, cz);
      camera.updateMatrixWorld();
    };

    updateCameraTransform(camCtrlRef.current.curX, camCtrlRef.current.curZ, camCtrlRef.current.curDist);

    const clientToNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const raycastGround = (clientX: number, clientY: number): THREE.Vector3 | null => {
      raycaster.setFromCamera(clientToNDC(clientX, clientY), camera);
      const hit = new THREE.Vector3();
      return raycaster.ray.intersectPlane(groundPlane, hit) ? hit : null;
    };

    const raycastBuilding = (clientX: number, clientY: number): BuildingId | null => {
      raycaster.setFromCamera(clientToNDC(clientX, clientY), camera);
      const hits = raycaster.intersectObjects(buildingsRoot.children, true);
      for (const hit of hits) {
        const bid = hit.object.userData?.buildingId as BuildingId | undefined;
        if (bid) return bid;
      }
      return null;
    };

    camCtrlRef.current.setPreset = (dist: number, x: number, z: number) => {
      const clamped = clampTarget(x, z);
      camCtrlRef.current.targetDist = THREE.MathUtils.clamp(dist, MIN_DIST, MAX_DIST);
      camCtrlRef.current.targetX = clamped.x;
      camCtrlRef.current.targetZ = clamped.z;
      setCameraMode(dist < 82 ? 'castle' : 'valley');
    };

    camCtrlRef.current.zoomByFactor = (factor: number) => {
      const next = THREE.MathUtils.clamp(camCtrlRef.current.targetDist * factor, MIN_DIST, MAX_DIST);
      camCtrlRef.current.targetDist = next;
      setCameraMode(next < 82 ? 'castle' : 'valley');
    };

    // ===== POINTER, TOUCH PINCH & WHEEL GESTURES (CURSOR-ANCHORED ZOOM + 1:1 GROUND PAN) =====
    const activePointers = new Map<number, { x: number; y: number }>();
    let pinchStartDist = 0;
    let pinchStartCamDist = 62;
    let dragState = {
      active: false,
      pointerId: -1,
      startX: 0,
      startY: 0,
      moved: false,
      wasPinch: false,
      lastGround: new THREE.Vector3(),
      hasGround: false,
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const before = raycastGround(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 0.87 : 1.15;
      const nextDist = THREE.MathUtils.clamp(camCtrlRef.current.targetDist * factor, MIN_DIST, MAX_DIST);
      camCtrlRef.current.targetDist = nextDist;
      setCameraMode(nextDist < 82 ? 'castle' : 'valley');

      // Pull camera target slightly toward hovered world point on zoom-in (Rise of Kingdoms feel!)
      if (before && e.deltaY < 0) {
        const pull = 0.22;
        const c = clampTarget(
          camCtrlRef.current.targetX + (before.x - camCtrlRef.current.targetX) * pull,
          camCtrlRef.current.targetZ + (before.z - camCtrlRef.current.targetZ) * pull
        );
        camCtrlRef.current.targetX = c.x;
        camCtrlRef.current.targetZ = c.z;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-hud-control="true"]')) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.max(20, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
        pinchStartCamDist = camCtrlRef.current.targetDist;
        dragState.active = false;
        dragState.moved = true;
        dragState.wasPinch = true;
        return;
      }

      const groundHit = raycastGround(e.clientX, e.clientY);
      dragState = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        wasPinch: false,
        lastGround: groundHit ? groundHit.clone() : new THREE.Vector3(),
        hasGround: Boolean(groundHit),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const ratio = pinchStartDist / Math.max(20, dist);
        const nextDist = THREE.MathUtils.clamp(pinchStartCamDist * ratio, MIN_DIST, MAX_DIST);
        camCtrlRef.current.targetDist = nextDist;
        setCameraMode(nextDist < 82 ? 'castle' : 'valley');
        return;
      }

      if (dragState.active && dragState.pointerId === e.pointerId) {
        const dxScreen = e.clientX - dragState.startX;
        const dyScreen = e.clientY - dragState.startY;
        if (!dragState.moved && Math.hypot(dxScreen, dyScreen) < DRAG_DEADZONE_PX) {
          return;
        }
        dragState.moved = true;

        const curGround = raycastGround(e.clientX, e.clientY);
        if (curGround && dragState.hasGround) {
          const deltaX = dragState.lastGround.x - curGround.x;
          const deltaZ = dragState.lastGround.z - curGround.z;
          const clamped = clampTarget(
            camCtrlRef.current.targetX + deltaX,
            camCtrlRef.current.targetZ + deltaZ
          );
          camCtrlRef.current.targetX = clamped.x;
          camCtrlRef.current.targetZ = clamped.z;
          camCtrlRef.current.curX = clamped.x;
          camCtrlRef.current.curZ = clamped.z;
          updateCameraTransform(clamped.x, clamped.z, camCtrlRef.current.curDist);
          const refreshed = raycastGround(e.clientX, e.clientY);
          if (refreshed) dragState.lastGround.copy(refreshed);
        }
        return;
      }

      // Mouse hover 3D Raycast detection
      if (e.pointerType === 'mouse' && !(e.target as HTMLElement).closest('[data-hud-control="true"]')) {
        const hit = raycastBuilding(e.clientX, e.clientY);
        if (hit !== currentHovered) {
          currentHovered = hit;
          setHoveredId(hit);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasTap =
        dragState.active &&
        dragState.pointerId === e.pointerId &&
        !dragState.moved &&
        !dragState.wasPinch;

      activePointers.delete(e.pointerId);
      if (dragState.pointerId === e.pointerId) {
        dragState.active = false;
        dragState.pointerId = -1;
      }

      // Exact 3D Raycast click opening the clicked building at ANY zoom/tilt!
      if (wasTap && !(e.target as HTMLElement).closest('[data-hud-control="true"]')) {
        const hitId = raycastBuilding(e.clientX, e.clientY);
        if (hitId) {
          onSelectRef.current(hitId);
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      const nw = Math.max(1, container.clientWidth);
      const nh = Math.max(1, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // ===== 60 FPS REAL-TIME 3D ANIMATION LOOP =====
    const clock = new THREE.Clock();
    const targetSkyColor = new THREE.Color();
    const targetSunColor = new THREE.Color();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      // 1. Silky damped Rise of Kingdoms camera interpolation
      const lerpAlpha = 1 - Math.exp(-dt * 9.5);
      const ctrl = camCtrlRef.current;
      ctrl.curX += (ctrl.targetX - ctrl.curX) * lerpAlpha;
      ctrl.curZ += (ctrl.targetZ - ctrl.curZ) * lerpAlpha;
      ctrl.curDist += (ctrl.targetDist - ctrl.curDist) * lerpAlpha;
      updateCameraTransform(ctrl.curX, ctrl.curZ, ctrl.curDist);

      // 2. Continuous 60fps Smooth 11-Minute Day/Night Solar Arc, Shadow Sweeping, Twilight & City Torches!
      const mood = envMoodRef.current;
      const dayPalette = SEASON_DAY_SKY[mood.season];

      // Sub-second continuous interpolation between 1-second authoritative ticks
      const subSec = Math.min(1.0, Math.max(0, (performance.now() - mood.syncedAtMs) / 1000));
      const totalCycle = mood.dayDurationSec + mood.nightDurationSec;
      const liveCyclePos = (mood.cyclePos + subSec) % Math.max(1, totalCycle);
      const isLiveDay = liveCyclePos < mood.dayDurationSec;

      const blendWindow = 42;
      let nf = isLiveDay ? 0 : 1;
      if (isLiveDay) {
        if (liveCyclePos < blendWindow) nf = 0.5 * (1 - liveCyclePos / blendWindow);
        else if (liveCyclePos > mood.dayDurationSec - blendWindow) {
          nf = 0.5 * (1 - (mood.dayDurationSec - liveCyclePos) / blendWindow);
        }
      } else {
        const intoNight = liveCyclePos - mood.dayDurationSec;
        if (intoNight < blendWindow) nf = 0.5 + 0.5 * (intoNight / blendWindow);
        else if (intoNight > mood.nightDurationSec - blendWindow) {
          nf = 0.5 + 0.5 * ((mood.nightDurationSec - intoNight) / blendWindow);
        }
      }
      const tw = Math.max(0, 1 - Math.abs(nf - 0.5) * 2.4);

      // Sun smoothly arcs East -> High Noon -> West during Day; fades to 0 at night so shadow never whips!
      const dayProgress = isLiveDay
        ? THREE.MathUtils.clamp(liveCyclePos / Math.max(1, mood.dayDurationSec), 0, 1)
        : liveCyclePos > mood.dayDurationSec + mood.nightDurationSec * 0.5
          ? 0
          : 1;
      const sunAngle = dayProgress * Math.PI;
      const sunX = -Math.cos(sunAngle) * 82;
      const sunY = Math.max(16, 18 + Math.sin(sunAngle) * 70);
      const sunZ = 44 - Math.sin(sunAngle) * 16;
      if (isLiveDay || nf < 0.85) {
        sunLight.position.lerp(tmpVec.set(sunX, sunY, sunZ), Math.min(1, dt * 3));
      } else {
        // Quietly reset sun back to eastern horizon while sun intensity is zero in deep night
        sunLight.position.set(-82, 18, 44);
      }

      // Moonlight gently arcs across the night sky
      const nightProgress = isLiveDay
        ? 0
        : THREE.MathUtils.clamp((liveCyclePos - mood.dayDurationSec) / Math.max(1, mood.nightDurationSec), 0, 1);
      const moonAngle = nightProgress * Math.PI;
      moonLight.position.set(
        Math.cos(moonAngle) * 68,
        Math.max(26, 30 + Math.sin(moonAngle) * 44),
        -38 + Math.sin(moonAngle) * 14
      );

      // Smooth sky, fog, sun, moon & IBL environment intensity interpolation
      const cDaySky = new THREE.Color(dayPalette.sky);
      const cTwilightSky = new THREE.Color(0xc97b4c);
      const cNightSky = new THREE.Color(0x0a1428);
      targetSkyColor.copy(cDaySky).lerp(cNightSky, nf).lerp(cTwilightSky, tw * 0.55);

      const cDaySun = new THREE.Color(dayPalette.sun);
      const cTwilightSun = new THREE.Color(0xff9642);
      targetSunColor.copy(cDaySun).lerp(cTwilightSun, tw * 0.78);

      const dayVisibility = THREE.MathUtils.clamp(1 - nf * 1.45, 0, 1);
      const wantSunInt = dayPalette.sunIntensity * dayVisibility * (1 - tw * 0.12);
      const wantMoonInt = THREE.MathUtils.clamp((nf - 0.35) / 0.65, 0, 1) * 0.78;
      const wantHemiInt = THREE.MathUtils.lerp(0.76, 0.28, nf);
      const wantEnvInt = THREE.MathUtils.lerp(0.92, 0.24, nf);

      sunLight.intensity += (wantSunInt - sunLight.intensity) * Math.min(1, dt * 3.5);
      moonLight.intensity += (wantMoonInt - moonLight.intensity) * Math.min(1, dt * 3.5);
      hemiLight.intensity += (wantHemiInt - hemiLight.intensity) * Math.min(1, dt * 3.5);
      scene.environmentIntensity += (wantEnvInt - scene.environmentIntensity) * Math.min(1, dt * 3.0);
      hemiLight.groundColor.lerp(new THREE.Color(nf > 0.5 ? 0x162033 : dayPalette.hemiGround), Math.min(1, dt * 2.5));

      // Subtle seasonal terrain tinting (Spring lush -> Summer golden -> Autumn ochre -> Winter frosted)
      const terrainMat = env.terrainMesh.material as THREE.MeshStandardMaterial;
      terrainMat.color.lerp(new THREE.Color(dayPalette.terrainTint), Math.min(1, dt * 1.8));

      (scene.background as THREE.Color).lerp(targetSkyColor, Math.min(1, dt * 3.5));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(targetSkyColor, Math.min(1, dt * 3.5));
      }
      sunLight.color.lerp(targetSunColor, Math.min(1, dt * 3.5));

      // Smoothly ramp up all 3D City Torches, Fire Halos & Warm PointLights as dusk falls!
      const allTorches = [...env.torches, ...buildingTorches];
      const torchWarmth = THREE.MathUtils.clamp((nf - 0.12) / 0.68, 0, 1);
      for (const t of allTorches) {
        const flick = 0.86 + Math.sin(elapsed * 11.0 + t.phase) * 0.15 + Math.cos(elapsed * 17.0 + t.phase) * 0.08;
        const scaleBoost = THREE.MathUtils.lerp(0.72, 1.32, torchWarmth);
        t.flame.scale.set(scaleBoost * (0.9 + flick * 0.12), scaleBoost * flick, scaleBoost * (0.9 + flick * 0.12));
        if (t.halo) {
          const hMat = t.halo.material as THREE.MeshBasicMaterial;
          hMat.opacity = THREE.MathUtils.lerp(0.06, 0.48, torchWarmth) * flick;
          const hs = THREE.MathUtils.lerp(0.65, 1.45, torchWarmth) * (0.94 + flick * 0.08);
          t.halo.scale.setScalar(hs);
        }
        if (t.light) {
          t.light.intensity = torchWarmth * 24 * flick;
        }
      }

      // 3. Animate Flowing Turquoise River Water + True NormalMap Specular Ripples + Drifting 3D Clouds
      textures.water.map.offset.x = (elapsed * 0.05) % 1;
      if (textures.water.normalMap) {
        textures.water.normalMap.offset.x = (elapsed * 0.078) % 1;
        textures.water.normalMap.offset.y = (elapsed * 0.024) % 1;
      }
      textures.water.roughnessMap.offset.x = (elapsed * 0.062) % 1;
      for (const c of env.clouds) {
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > c.maxX) c.mesh.position.x = c.minX;
      }

      // 4. Animate Building Props (Spinning Astrolabe, Windmills, Waterwheels) + Hover Ring
      for (const prop of buildingPropsAnim) {
        if (prop.kind === 'spinY') prop.mesh.rotation.y += prop.speed * dt;
        else if (prop.kind === 'spinZ') prop.mesh.rotation.z += prop.speed * dt;
        else if (prop.kind === 'spinX') prop.mesh.rotation.x += prop.speed * dt;
      }
      for (const id of ALL_SLOTS) {
        const b = builtBuildings[id];
        if (!b) continue;
        const mat = b.selectionRing.material as THREE.MeshBasicMaterial;
        const want = currentHovered === id ? 0.92 : id === 'court' ? 0.28 : 0;
        mat.opacity += (want - mat.opacity) * Math.min(1, dt * 12);
        if (currentHovered === id) {
          b.selectionRing.rotation.z += dt * 0.8;
        }
      }

      // 5. Animate 3D Living Humans (King, Commanders, Soldiers, Merchants, Farmers, Miners & Builders)
      updateAnimatedHumans3D(activeHumans, dt, elapsed);
      updateAnimatedHumans3D(builderHumans, dt, elapsed);

      // 6. Render WebGL Frame
      renderer.render(scene, camera);

      // 7. Project 3D World Coordinates -> 2D Screen Positions for Crisp Zero-Lag Floating Persian Labels & Badges!
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      for (const id of ALL_SLOTS) {
        const slot = BUILDING_SLOTS_3D[id];
        const labelEl = labelRefs.current[id];
        if (labelEl) {
          projVec.set(slot.x, 0.4, slot.z + slot.footprintRadius * 0.72).project(camera);
          const visible = projVec.z < 1 && projVec.x > -1.15 && projVec.x < 1.15 && projVec.y > -1.15 && projVec.y < 1.15;
          if (visible) {
            const sx = (projVec.x * 0.5 + 0.5) * cw;
            const sy = (-projVec.y * 0.5 + 0.5) * ch;
            labelEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
            labelEl.style.opacity = '1';
          } else {
            labelEl.style.opacity = '0';
          }
        }

        const badgeEl = badgeRefs.current[id];
        if (badgeEl) {
          tmpVec.set(slot.x, slot.labelHeight * 0.82, slot.z).project(camera);
          const visible = tmpVec.z < 1 && tmpVec.x > -1.1 && tmpVec.x < 1.1 && tmpVec.y > -1.1 && tmpVec.y < 1.1;
          if (visible) {
            const sx = (tmpVec.x * 0.5 + 0.5) * cw;
            const sy = (-tmpVec.y * 0.5 + 0.5) * ch;
            badgeEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
            badgeEl.style.opacity = '1';
          } else {
            badgeEl.style.opacity = '0';
          }
        }
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      sceneApiRef.current = null;
      skyEnv.dispose();
      textures.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) container.removeChild(domEl);
    };
  }, []);

  // Dynamically rebuild 3D Era architecture whenever Era or Citadel unlock threshold changes!
  useEffect(() => {
    sceneApiRef.current?.rebuildBuildings(state.era, state.buildings.citadel);
  }, [state.era, state.buildings.citadel >= 3, state.buildings.citadel >= 11]);

  // Dynamically wrap 3D wooden scaffolding + hammering builders around upgrading buildings!
  const activeBuildKey = state.buildQueues.map((q) => q.buildingId).sort().join(',');
  useEffect(() => {
    sceneApiRef.current?.syncScaffolding(state.buildQueues.map((q) => q.buildingId));
  }, [activeBuildKey]);

  // Dynamically update Shahanshah & appointed Commanders strolling the 3D avenues!
  useEffect(() => {
    sceneApiRef.current?.syncPopulation(
      state.era,
      Boolean(state.attackCommanderId),
      Boolean(state.defenseCommanderId)
    );
  }, [state.era, state.attackCommanderId, state.defenseCommanderId]);

  const activeQueuesByBuilding = state.buildQueues.reduce((acc, q) => {
    acc[q.buildingId] = q;
    return acc;
  }, {} as Partial<Record<BuildingId, (typeof state.buildQueues)[number]>>);

  const isBarracks = (
    id: BuildingId
  ): id is 'infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop' =>
    BARRACKS_IDS.includes(id as 'infantry_barracks');

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none touch-none bg-[#1B2632] ${
        hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* FULL-SCREEN THREE.JS WEBGL 3D CANVAS */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* PROJECTED 3D-TO-2D BUILDING LABELS & LIVE WORLD STATUS BADGES (strictly pointer-events-none) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {ALL_SLOTS.map((id) => {
          const def = BUILDINGS[id];
          const lv = state.buildings[id] || 0;
          const locked = state.buildings.citadel < def.unlockCitadelLevel;
          const isCourt = id === 'court';
          const isInfirmary = id === 'infirmary';
          const isHovered = hoveredId === id;
          const activeBuild = activeQueuesByBuilding[id];
          const barracksFlag = isBarracks(id);
          const trainingNow = barracksFlag && state.troopQueues[id].length > 0;
          const barracksIdle = barracksFlag && !locked && !activeBuild && !trainingNow;
          const showTopBadge =
            Boolean(activeBuild) ||
            (isInfirmary && totalWounded > 0 && !activeBuild) ||
            barracksIdle ||
            (trainingNow && !activeBuild);

          return (
            <React.Fragment key={id}>
              {/* Compact Floating Name & Level Pill anchored to 3D building base */}
              <div
                ref={(el) => {
                  labelRefs.current[id] = el;
                }}
                style={{ left: 0, top: 0, opacity: 0 }}
                className="absolute will-change-transform pointer-events-none"
              >
                <div
                  className={`flex items-center gap-1 px-2 py-[3px] rounded-full backdrop-blur-md border shadow-[0_4px_12px_rgba(0,0,0,0.7)] transition-transform duration-150 ${
                    isCourt
                      ? 'bg-gradient-to-l from-amber-950/92 via-obsidian-950/92 to-amber-950/92 border-gold-300/90'
                      : isHovered
                        ? 'bg-obsidian-900/95 border-gold-300 scale-110'
                        : 'bg-obsidian-950/78 border-gold-400/45'
                  }`}
                >
                  {isCourt && <Crown className="w-2.5 h-2.5 text-gold-300 shrink-0" />}
                  <span
                    className={`px-1.5 py-[1px] rounded-full text-[8.5px] font-black border tabular-nums leading-none ${
                      locked ? 'bg-slate-800 text-slate-300 border-slate-600' : ERA_PILL_STYLES[state.era]
                    }`}
                  >
                    {locked ? <Lock className="w-2.5 h-2.5 inline" /> : lv.toLocaleString('fa-IR')}
                  </span>
                  <span
                    className={`text-[9.5px] font-extrabold leading-none whitespace-nowrap ${
                      isCourt ? 'text-gold-200' : 'text-ivory'
                    }`}
                  >
                    {def.name}
                  </span>
                </div>
              </div>

              {/* Live World Status Badge anchored above 3D building roof */}
              {showTopBadge && (
                <div
                  ref={(el) => {
                    badgeRefs.current[id] = el;
                  }}
                  style={{ left: 0, top: 0, opacity: 0 }}
                  className="absolute will-change-transform pointer-events-none"
                >
                  {activeBuild ? (
                    <div className="px-2 py-0.5 rounded-full bg-obsidian-950/92 border border-amber-400 text-[10px] font-black text-amber-300 shadow-lg tabular-nums whitespace-nowrap">
                      در حال ساخت · {formatDuration(activeBuild.remainingSec)}
                    </div>
                  ) : isInfirmary && totalWounded > 0 ? (
                    <div className="px-2.5 py-1 rounded-full bg-crimson-600 border-2 border-white text-[10px] font-black text-white flex items-center gap-1 shadow-[0_4px_14px_rgba(220,38,38,0.85)] whitespace-nowrap animate-bounce">
                      <HeartPulse className="w-3.5 h-3.5 text-emerald-200" />
                      <span className="tabular-nums">{totalWounded.toLocaleString('fa-IR')} مجروح</span>
                    </div>
                  ) : trainingNow ? (
                    <div className="px-2.5 py-0.5 rounded-full bg-crimson-600/95 border border-gold-300 text-[9.5px] font-black text-white flex items-center gap-1 shadow-lg whitespace-nowrap">
                      <Swords className="w-3 h-3" />
                      <span>در حال تمرین</span>
                    </div>
                  ) : barracksIdle ? (
                    <div className="px-2 py-0.5 rounded-full bg-obsidian-950/90 border border-gold-300/85 text-[9.5px] font-extrabold text-gold-300 flex items-center gap-1 shadow-lg whitespace-nowrap">
                      <Moon className="w-3 h-3 text-amber-300" />
                      <span>آماده آموزش</span>
                    </div>
                  ) : null}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* FLOATING INCOMING ONLINE RAID WARNING */}
      {state.incomingRaid && (
        <motion.button
          type="button"
          data-hud-control="true"
          onClick={onInspectRaid}
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-30 rounded-xl border border-crimson-400 bg-gradient-to-l from-crimson-600/92 to-obsidian-950/95 px-4 py-2 shadow-2xl flex items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
          <div className="text-right">
            <div className="text-xs font-black text-white">
              حمله غارتگران: {state.incomingRaid.raiderName}
            </div>
            <div className="text-[11px] text-red-100 tabular-nums">
              برخورد تا {formatDuration(state.incomingRaid.remainingSec)} دیگر · پیروزی = غنیمت فراوان!
            </div>
          </div>
        </motion.button>
      )}

      {/* FLOATING 3D RISE-OF-KINGDOMS CAMERA PRESETS (BOTTOM-LEFT) */}
      <div
        data-hud-control="true"
        className="absolute bottom-3 left-3 z-30 flex items-center gap-1.5 persian-panel rounded-xl p-1.5"
      >
        <button
          type="button"
          onClick={() => camCtrlRef.current.setPreset(52, 0, -2)}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition-colors ${
            cameraMode === 'castle'
              ? 'bg-gold-500/30 text-gold-300 border border-gold-400/60'
              : 'text-parchment hover:text-ivory'
          }`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>نمای قلعه</span>
        </button>
        <button
          type="button"
          onClick={() => camCtrlRef.current.setPreset(112, 0, 8)}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition-colors ${
            cameraMode === 'valley'
              ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/55'
              : 'text-parchment hover:text-ivory'
          }`}
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>نمای دشت</span>
        </button>
        <div className="w-px h-5 bg-gold-500/25 mx-0.5" />
        <button
          type="button"
          onClick={() => camCtrlRef.current.zoomByFactor(0.82)}
          className="p-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 text-gold-300"
          aria-label="بزرگ‌نمایی"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => camCtrlRef.current.zoomByFactor(1.22)}
          className="p-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 text-gold-300"
          aria-label="کوچک‌نمایی"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => camCtrlRef.current.setPreset(62, 0, 2)}
          className="p-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 text-parchment hover:text-ivory"
          aria-label="مرکز نقشه"
          title="بازگشت به مرکز ارگ"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
