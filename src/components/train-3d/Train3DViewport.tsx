import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import type { CameraMode, LiveTrainStatus } from '@/src/types/railway';
import { loadTrainModel } from './trainModelLoader';

interface Train3DViewportProps {
  status: LiveTrainStatus;
  cameraMode: CameraMode;
  onCameraModeChange: (mode: CameraMode) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  followTrain: boolean;
  onToggleFollow: () => void;
  progress: number;
  onProgressTick: (nextProgress: number) => void;
}

// Reusable scratch math objects to prevent GC inside animation loop
const _vec3 = new THREE.Vector3();
const _target = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _lookAhead = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Train3DViewport: React.FC<Train3DViewportProps> = ({
  status,
  cameraMode,
  onCameraModeChange,
  isPlaying,
  onTogglePlay,
  followTrain,
  onToggleFollow,
  progress,
  onProgressTick,
}) => {
  const { t, preferences } = useApp();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);

  // Refs for mutable animation parameters without tearing down WebGL context
  const isPlayingRef = useRef(isPlaying);
  const followRef = useRef(followTrain);
  const cameraModeRef = useRef(cameraMode);
  const themeRef = useRef(preferences.theme);
  const progressRef = useRef(progress);
  const onProgressTickRef = useRef(onProgressTick);
  const modelTypeRef = useRef(status.modelType);
  const animEnabledRef = useRef(preferences.animationsEnabled);
  const cameraTweenRef = useRef<gsap.core.Tween | null>(null);
  const controlsTargetTweenRef = useRef<gsap.core.Tween | null>(null);

  isPlayingRef.current = isPlaying;
  followRef.current = followTrain;
  cameraModeRef.current = cameraMode;
  themeRef.current = preferences.theme;
  progressRef.current = progress;
  onProgressTickRef.current = onProgressTick;
  modelTypeRef.current = status.modelType;
  animEnabledRef.current = preferences.animationsEnabled;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const isDark = themeRef.current === 'dark';
    const skyColor = isDark ? 0x181b20 : 0xeef3f8;
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, 0.0046);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 450);
    camera.position.set(28, 22, 34);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 12;
    controls.maxDistance = 120;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;

    controls.addEventListener('start', () => {
      cameraTweenRef.current?.kill();
      controlsTargetTweenRef.current?.kill();
    });

    // Studio 3-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(
      isDark ? 0x99b8dc : 0xddeeff,
      isDark ? 0x2b241d : 0xd9cbb8,
      isDark ? 0.65 : 1.0
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, isDark ? 1.8 : 2.2);
    keyLight.position.set(42, 65, 36);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -65;
    keyLight.shadow.camera.right = 65;
    keyLight.shadow.camera.top = 65;
    keyLight.shadow.camera.bottom = -65;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb36b, 0.55);
    rimLight.position.set(-40, 20, -35);
    scene.add(rimLight);

    // ── Expansive Ground Terrain extending to horizon fog ──
    const groundMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x232629 : 0xdfe6d8,
      roughness: 0.96,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.26;
    ground.receiveShadow = true;
    scene.add(ground);

    // Subtle railway corridor grid lines
    const gridHelper = new THREE.GridHelper(
      260,
      40,
      isDark ? 0x353940 : 0xc8d1c2,
      isDark ? 0x2b2f36 : 0xd3dccd
    );
    gridHelper.position.y = -0.24;
    scene.add(gridHelper);

    // ── Closed Scenic Track Loop (CatmullRomCurve3) ──
    const trackPoints: THREE.Vector3[] = [];
    const loopCount = 24;
    for (let i = 0; i < loopCount; i++) {
      const a = (i / loopCount) * Math.PI * 2;
      const rx = 52 + Math.sin(a * 2) * 8;
      const rz = 38 + Math.cos(a * 3) * 4;
      trackPoints.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * rz));
    }
    const curve = new THREE.CatmullRomCurve3(trackPoints, true);

    // Gravel Ballast Bed
    const ballastShape = new THREE.Shape();
    ballastShape.moveTo(-2.1, -0.26);
    ballastShape.lineTo(2.1, -0.26);
    ballastShape.lineTo(1.5, -0.05);
    ballastShape.lineTo(-1.5, -0.05);
    ballastShape.closePath();

    const ballastGeo = new THREE.ExtrudeGeometry(ballastShape, {
      steps: 220,
      bevelEnabled: false,
      extrudePath: curve,
    });
    const ballastMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x454341 : 0x8f8a82,
      roughness: 0.96,
      metalness: 0.02,
    });
    const ballast = new THREE.Mesh(ballastGeo, ballastMat);
    ballast.receiveShadow = true;
    scene.add(ballast);

    // Concrete Sleepers (InstancedMesh)
    const sleeperCount = 260;
    const sleeperGeo = new THREE.BoxGeometry(2.35, 0.09, 0.24);
    const sleeperMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x5c5b59 : 0xbbb6ac,
      roughness: 0.9,
      metalness: 0.05,
    });
    const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
    sleepers.receiveShadow = true;
    for (let i = 0; i < sleeperCount; i++) {
      const tPos = i / sleeperCount;
      curve.getPointAt(tPos, _vec3);
      curve.getTangentAt(tPos, _tangent);
      _dummy.position.set(_vec3.x, -0.02, _vec3.z);
      _lookAhead.copy(_dummy.position).add(_tangent);
      _dummy.lookAt(_lookAhead);
      _dummy.updateMatrix();
      sleepers.setMatrixAt(i, _dummy.matrix);
    }
    sleepers.computeBoundingSphere();
    scene.add(sleepers);

    // Twin Steel Rails built from offset curves
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xaab2bd,
      roughness: 0.28,
      metalness: 0.9,
    });
    const leftPts: THREE.Vector3[] = [];
    const rightPts: THREE.Vector3[] = [];
    const sampleCount = 160;
    for (let i = 0; i < sampleCount; i++) {
      const tPos = i / sampleCount;
      curve.getPointAt(tPos, _vec3);
      curve.getTangentAt(tPos, _tangent);
      const rightX = -_tangent.z;
      const rightZ = _tangent.x;
      leftPts.push(new THREE.Vector3(_vec3.x - rightX * 0.76, 0.02, _vec3.z - rightZ * 0.76));
      rightPts.push(new THREE.Vector3(_vec3.x + rightX * 0.76, 0.02, _vec3.z + rightZ * 0.76));
    }
    const leftRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts, true), 200, 0.045, 6, true),
      railMat
    );
    const rightRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts, true), 200, 0.045, 6, true),
      railMat
    );
    scene.add(leftRail, rightRail);

    // Overhead Electric Traction Masts (InstancedMesh)
    const mastCount = 30;
    const mastGeo = new THREE.BoxGeometry(0.18, 5.4, 0.18);
    const mastMat = new THREE.MeshStandardMaterial({
      color: 0x67707c,
      roughness: 0.55,
      metalness: 0.7,
    });
    const masts = new THREE.InstancedMesh(mastGeo, mastMat, mastCount);
    const armGeo = new THREE.BoxGeometry(3.4, 0.1, 0.1);
    const arms = new THREE.InstancedMesh(armGeo, mastMat, mastCount);
    for (let i = 0; i < mastCount; i++) {
      const tPos = i / mastCount;
      curve.getPointAt(tPos, _vec3);
      curve.getTangentAt(tPos, _tangent);
      const sideX = -_tangent.z * 2.9;
      const sideZ = _tangent.x * 2.9;
      _dummy.position.set(_vec3.x + sideX, 2.44, _vec3.z + sideZ);
      _lookAhead.copy(_dummy.position).add(_tangent);
      _dummy.lookAt(_lookAhead);
      _dummy.updateMatrix();
      masts.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(_vec3.x + sideX * 0.45, 4.95, _vec3.z + sideZ * 0.45);
      _dummy.updateMatrix();
      arms.setMatrixAt(i, _dummy.matrix);
    }
    masts.castShadow = !isSoftwareGl;
    masts.computeBoundingSphere();
    arms.computeBoundingSphere();
    scene.add(masts, arms);

    // Scenic low-poly trees around perimeter (InstancedMesh)
    const treeCount = 72;
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 2.0, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.92 });
    const crownGeo = new THREE.ConeGeometry(1.75, 4.2, 8);
    const crownMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x2c4a32 : 0x5d844c,
      roughness: 0.85,
    });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
    for (let i = 0; i < treeCount; i++) {
      const ang = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.12;
      const dist = i % 2 === 0 ? 70 + (i % 5) * 6 : 18 + (i % 4) * 5;
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * (dist * 0.76);
      const scale = 0.85 + (i % 4) * 0.1;

      _dummy.position.set(tx, 0.74 * scale, tz);
      _dummy.rotation.set(0, i * 0.7, 0);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      trunks.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(tx, 3.0 * scale, tz);
      _dummy.updateMatrix();
      crowns.setMatrixAt(i, _dummy.matrix);
    }
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    scene.add(trunks, crowns);

    // Simple wayside station platform
    const platformGroup = new THREE.Group();
    curve.getPointAt(0, _vec3);
    curve.getTangentAt(0, _tangent);
    platformGroup.position.set(_vec3.x + 5.8, -0.24, _vec3.z);
    const platDeck = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.9, 18),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x3b3e44 : 0xdfd8ce, roughness: 0.86 })
    );
    platDeck.position.y = 0.45;
    platDeck.receiveShadow = true;
    const platCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.22, 13.5),
      new THREE.MeshStandardMaterial({ color: 0xf07818, roughness: 0.36, metalness: 0.2 })
    );
    platCanopy.position.set(0.4, 3.6, 0);
    platCanopy.castShadow = !isSoftwareGl;
    platformGroup.add(platDeck, platCanopy);
    for (const pz of [-5, 0, 5]) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 2.8, 8),
        mastMat
      );
      pillar.position.set(0.4, 2.2, pz);
      platformGroup.add(pillar);
    }
    scene.add(platformGroup);

    // Orange route guide line floating subtly below rail center
    const routeLineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(180));
    const routeLine = new THREE.Line(
      routeLineGeo,
      new THREE.LineBasicMaterial({ color: 0xf07818, transparent: true, opacity: 0.55 })
    );
    routeLine.position.y = 0.06;
    scene.add(routeLine);

    // Train container group
    const trainAnchor = new THREE.Group();
    scene.add(trainAnchor);
    let activeTrainGroup: THREE.Group | null = null;
    let currentLoadedType = '';

    const loadActiveTrain = async (type: 'express' | 'vande-bharat') => {
      if (currentLoadedType === type) return;
      currentLoadedType = type;
      setModelLoading(true);
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const loaded = await loadTrainModel(type, { useExternalGlb: false, maxAnisotropy: maxAniso });
      if (activeTrainGroup) {
        trainAnchor.remove(activeTrainGroup);
      }
      activeTrainGroup = loaded.group;
      trainAnchor.add(activeTrainGroup);
      setModelLoading(false);
    };

    void loadActiveTrain(modelTypeRef.current);

    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;
    let localProgress = progressRef.current;
    let syncTimer = 0;
    let lastCameraMode = cameraModeRef.current;

    const placeTrainAt = (p: number) => {
      const u = ((p % 1) + 1) % 1;
      curve.getPointAt(u, _vec3);
      curve.getTangentAt(u, _tangent);
      trainAnchor.position.set(_vec3.x, 0.02, _vec3.z);
      _lookAhead.copy(trainAnchor.position).add(_tangent);
      trainAnchor.lookAt(_lookAhead);
    };

    const setCameraPreset = (mode: CameraMode, instant = false) => {
      placeTrainAt(localProgress);
      const tx = trainAnchor.position.x;
      const tz = trainAnchor.position.z;
      const destPos =
        mode === 'top'
          ? { x: tx, y: 74, z: tz + 0.8 }
          : { x: tx + 24, y: 17, z: tz + 26 };

      cameraTweenRef.current?.kill();
      controlsTargetTweenRef.current?.kill();

      if (instant) {
        camera.position.set(destPos.x, destPos.y, destPos.z);
        controls.target.set(tx, 1.4, tz);
        controls.update();
      } else {
        cameraTweenRef.current = gsap.to(camera.position, {
          ...destPos,
          duration: 0.9,
          ease: 'power3.out',
        });
        controlsTargetTweenRef.current = gsap.to(controls.target, {
          x: tx,
          y: 1.4,
          z: tz,
          duration: 0.9,
          ease: 'power3.out',
        });
      }
    };

    placeTrainAt(localProgress);
    setCameraPreset(cameraModeRef.current, true);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Sync theme background/fog dynamically
      const darkNow = themeRef.current === 'dark';
      const targetBg = darkNow ? 0x181b20 : 0xeef3f8;
      if ((scene.background as THREE.Color).getHex() !== targetBg) {
        (scene.background as THREE.Color).setHex(targetBg);
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.setHex(targetBg);
        groundMat.color.setHex(darkNow ? 0x232629 : 0xdfe6d8);
        ballastMat.color.setHex(darkNow ? 0x454341 : 0x8f8a82);
        hemiLight.intensity = darkNow ? 0.65 : 1.0;
      }

      if (currentLoadedType !== modelTypeRef.current) {
        void loadActiveTrain(modelTypeRef.current);
      }

      if (lastCameraMode !== cameraModeRef.current) {
        lastCameraMode = cameraModeRef.current;
        setCameraPreset(cameraModeRef.current, false);
      }

      if (isPlayingRef.current && animEnabledRef.current) {
        localProgress = (localProgress + dt * 0.016) % 1;
        syncTimer += dt;
        if (syncTimer >= 0.35) {
          syncTimer = 0;
          onProgressTickRef.current(localProgress);
        }
      } else {
        localProgress = progressRef.current;
      }

      placeTrainAt(localProgress);

      if (followRef.current) {
        _target.set(trainAnchor.position.x, 1.4, trainAnchor.position.z);
        const lerpAlpha = 1 - Math.exp(-3.5 * dt);
        controls.target.lerp(_target, lerpAlpha);
        if (cameraModeRef.current === 'top') {
          _vec3.set(trainAnchor.position.x, camera.position.y, trainAnchor.position.z + 0.8);
          camera.position.lerp(_vec3, lerpAlpha * 0.7);
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      cameraTweenRef.current?.kill();
      controlsTargetTweenRef.current?.kill();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      envTex.dispose();
      renderer.dispose();
    };
  }, [resetCounter]);

  if (webglError) {
    return (
      <div className="flex h-[420px] w-full flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#FFF0E3]/60 p-6 text-center dark:border-[#2E2E2E] dark:bg-[#242424]">
        <Compass className="mb-3 h-10 w-10 text-[#F07818]" />
        <p className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
          {t.tracking.webglUnavailableTitle}
        </p>
        <p className="mt-1 max-w-md text-sm text-[#777777] dark:text-[#A3A3A3]">
          {t.tracking.webglUnavailableBody}
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[430px] w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#EEF3F8] sm:h-[500px] dark:border-[#2E2E2E] dark:bg-[#181B20]">
      {/* Isolated WebGL canvas mount container */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Minimal top-left model identification (zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF]/95 px-3 py-1.5 text-xs text-[#292929] shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95 dark:text-[#F2F2F2]">
          <span className="font-semibold text-[#F07818]">
            {status.modelType === 'vande-bharat' ? t.tracking.vandeBharat3D : t.tracking.express3D}
          </span>
          <span className="mx-1.5 text-[#777777]" aria-hidden="true">·</span>
          <span className="tabular-nums font-mono">{status.trainNumber}</span>
          <span className="mx-1.5 text-[#777777]" aria-hidden="true">·</span>
          <span className="text-[#777777] dark:text-[#A3A3A3]">{t.tracking.proceduralLabel} · {t.simulatedBadge}</span>
        </div>
        {modelLoading && (
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF]/95 px-3 py-1.5 text-xs font-medium text-[#292929] shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95 dark:text-[#F2F2F2]">
            {t.tracking.loading3D}
          </div>
        )}
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 z-10 flex w-[min(94%,740px)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsCollapsed((prev) => !prev)}
          className="btn-press mb-1.5 inline-flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF]/95 px-3 py-1 text-[11px] font-medium text-[#292929] shadow-sm transition-colors hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95 dark:text-[#F2F2F2]"
        >
          {controlsCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {controlsCollapsed ? t.actions.showControls : t.actions.hideControls}
        </button>

        {!controlsCollapsed && (
          <div className="flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF]/95 p-2 shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95">
            {/* Camera Mode Toggle */}
            <div className="flex items-center gap-1 rounded-xl bg-[#F7F7F7] p-1 dark:bg-[#242424]">
              <button
                type="button"
                onClick={() => onCameraModeChange('isometric')}
                className={`btn-press inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                  cameraMode === 'isometric'
                    ? 'bg-[#F07818] text-white'
                    : 'text-[#292929] hover:text-[#F07818] dark:text-[#E5E5E5]'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                {t.actions.isometricView}
              </button>
              <button
                type="button"
                onClick={() => onCameraModeChange('top')}
                className={`btn-press inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                  cameraMode === 'top'
                    ? 'bg-[#F07818] text-white'
                    : 'text-[#292929] hover:text-[#F07818] dark:text-[#E5E5E5]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                {t.actions.topView}
              </button>
            </div>

            <button
              type="button"
              onClick={onTogglePlay}
              className="btn-press inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#EAEAEA] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#292929] transition-colors hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#363636] dark:bg-[#242424] dark:text-[#F2F2F2]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? t.actions.pause : t.actions.play}
            </button>

            <button
              type="button"
              onClick={onToggleFollow}
              className={`btn-press inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[12px] border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                followTrain
                  ? 'border-[#F07818] bg-[#FFF0E3] text-[#F07818] dark:bg-[#2B1D12]'
                  : 'border-[#EAEAEA] bg-[#FFFFFF] text-[#292929] hover:border-[#F07818] dark:border-[#363636] dark:bg-[#242424] dark:text-[#F2F2F2]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              {t.actions.followTrain}
            </button>

            <button
              type="button"
              onClick={() => setResetCounter((c) => c + 1)}
              className="btn-press inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#EAEAEA] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#292929] transition-colors hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#363636] dark:bg-[#242424] dark:text-[#F2F2F2]"
              title={t.actions.reset}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.actions.reset}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
