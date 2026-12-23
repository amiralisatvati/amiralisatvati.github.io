import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../three/audio';
import { HERO_CAMERA, STATIONS, Station } from '../three/sceneConfig';
import {
  buildAmbientField,
  buildConnectingArcs,
  buildHeroAstrolabe,
  buildStationSculpture,
  createMaterialPalette,
  StationHandle,
} from '../three/sculptures';
import { createFloorGridTexture } from '../three/textures';

interface ObservatoryCanvasProps {
  activeStationId: string | null;
  onSelectStation: (station: Station | null) => void;
  onHoverStation: (station: Station | null) => void;
  onReady: () => void;
}

const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();

export function ObservatoryCanvas({
  activeStationId,
  onSelectStation,
  onHoverStation,
  onReady,
}: ObservatoryCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<string | null>(activeStationId);
  const onSelectRef = useRef(onSelectStation);
  const onHoverRef = useRef(onHoverStation);
  const onReadyRef = useRef(onReady);
  const transitionGoalRef = useRef<{
    cam: THREE.Vector3;
    look: THREE.Vector3;
    active: boolean;
  }>({
    cam: new THREE.Vector3(...HERO_CAMERA.camPos),
    look: new THREE.Vector3(...HERO_CAMERA.lookAt),
    active: false,
  });

  useEffect(() => {
    onSelectRef.current = onSelectStation;
    onHoverRef.current = onHoverStation;
    onReadyRef.current = onReady;
  }, [onSelectStation, onHoverStation, onReady]);

  // Smoothly fly camera when activeStationId changes from HUD or click
  useEffect(() => {
    activeIdRef.current = activeStationId;
    if (!activeStationId) {
      transitionGoalRef.current.cam.set(...HERO_CAMERA.camPos);
      transitionGoalRef.current.look.set(...HERO_CAMERA.lookAt);
      transitionGoalRef.current.active = true;
      return;
    }
    const found = STATIONS.find((s) => s.id === activeStationId);
    if (found) {
      transitionGoalRef.current.cam.set(...found.camPos);
      transitionGoalRef.current.look.set(...found.lookAt);
      transitionGoalRef.current.active = true;
    }
  }, [activeStationId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL strictly for rendering cost (never altering scene content)
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0d11);
    scene.fog = new THREE.FogExp2(0x0b0d11, 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(...HERO_CAMERA.camPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Mandatory Studio PBR Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    // Warm/cool balanced 3-point studio lighting
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x1e2026, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(8, 12, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x14b8a6, 1.15);
    rimLight.position.set(-10, 6, -9);
    scene.add(rimLight);

    const warmAccent = new THREE.PointLight(0xf59e0b, 1.6, 26, 2);
    warmAccent.position.set(4, 4.5, -5);
    scene.add(warmAccent);

    // Infinite subtle architectural grid floor
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const floorTex = createFloorGridTexture(maxAniso);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.78,
        metalness: 0.18,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Build sculptural materials, hero astrolabe, 6 stations & ambient field
    const mats = createMaterialPalette(isSoftwareGl);
    const { group: heroGroup, rig: heroRig } = buildHeroAstrolabe(mats, maxAniso);
    scene.add(heroGroup);

    const arcsGroup = buildConnectingArcs(STATIONS);
    scene.add(arcsGroup);

    const stationHandles: StationHandle[] = STATIONS.map((station) => {
      const handle = buildStationSculpture(station, mats);
      scene.add(handle.group);
      return handle;
    });
    const hitProxies = stationHandles.map((h) => h.hitProxy);

    const { mesh: ambientField, rig: ambientRig } = buildAmbientField();
    scene.add(ambientField);

    // OrbitControls with damping (disabled autoRotate & damping on software GL)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 21;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.minPolarAngle = 0.18;
    controls.enablePan = false;
    controls.target.set(...HERO_CAMERA.lookAt);

    // Cancel scripted camera fly-to the moment user grabs the camera
    const onControlStart = () => {
      transitionGoalRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster strictly on layer 1 (hit proxies)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let hoveredId: string | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let lastRaycast = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updateMouseNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerX = _mouseNdc.x;
      pointerY = _mouseNdc.y;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateMouseNdc(e);
      const now = performance.now();
      if (now - lastRaycast < 45) return;
      lastRaycast = now;

      raycaster.setFromCamera(_mouseNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      const nextId = hits.length > 0 ? (hits[0].object.userData.stationId as string) : null;

      if (nextId !== hoveredId) {
        hoveredId = nextId;
        const found = nextId ? STATIONS.find((s) => s.id === nextId) ?? null : null;
        onHoverRef.current(found);
        if (found) soundEngine.playHover();
        renderer.domElement.style.cursor = found ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (!hoveredId) renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerUp = (e: PointerEvent) => {
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      const moved = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (moved > 8) return; // Drag, not click

      updateMouseNdc(e);
      raycaster.setFromCamera(_mouseNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const sid = hits[0].object.userData.stationId as string;
        const found = STATIONS.find((s) => s.id === sid) ?? null;
        if (found) {
          soundEngine.playSelect(STATIONS.indexOf(found) + 1);
          onSelectRef.current(found);
        }
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Software-GL safe animation loop
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReduced ? 0 : clock.elapsedTime;

      // Damped camera fly-to transitions
      if (transitionGoalRef.current.active) {
        _targetCam.copy(transitionGoalRef.current.cam);
        _targetLook.copy(transitionGoalRef.current.look);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 3.6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 3.6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 3.6, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 4.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 4.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 4.0, dt);

        if (
          camera.position.distanceTo(_targetCam) < 0.04 &&
          controls.target.distanceTo(_targetLook) < 0.04
        ) {
          transitionGoalRef.current.active = false;
        }
      }

      heroRig.update(elapsed, dt, pointerX, pointerY);
      ambientRig.update(elapsed, dt, pointerX, pointerY);

      for (const h of stationHandles) {
        h.setHovered(h.station.id === hoveredId);
        h.setSelected(h.station.id === activeIdRef.current);
        h.update(elapsed, dt);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    // Signal ready right after first frame renders
    renderer.render(scene, camera);
    onReadyRef.current();
    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material.dispose();
        }
      });
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 h-full w-full" />;
}
