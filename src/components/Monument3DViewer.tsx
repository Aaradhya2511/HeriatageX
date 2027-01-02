import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Box,
  Grid,
  Layers,
  AlertTriangle,
  Info,
  Pause,
  Play,
  Loader2,
  Compass,
  RefreshCw,
} from 'lucide-react';
import { MonumentAssetEntry } from '../data/heritage/types.ts';
import {
  CameraPresetPoint,
  InteriorLightSpec,
  disposeObject3D,
  loadProceduralMonumentAsync,
} from './three/proceduralModels.ts';
import { applyTextureAnisotropy, getContactShadowTexture, yieldToMain } from './three/textures.ts';

export type ViewerRenderMode = 'solid' | 'wireframe' | 'massing';

interface Monument3DViewerProps {
  monumentName: string;
  asset: MonumentAssetEntry;
  initialMode?: ViewerRenderMode;
}

interface LoadStageState {
  step: number;
  total: number;
  title: string;
  detail: string;
}

const INITIAL_STAGE: LoadStageState = {
  step: 1,
  total: 5,
  title: 'Initializing 3D Viewport',
  detail: 'Preparing interactive scene workspace...',
};

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(r);
  } catch {
    return false;
  }
}

export const Monument3DViewer: React.FC<Monument3DViewerProps> = ({
  monumentName,
  asset,
  initialMode = 'solid',
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [renderMode, setRenderMode] = useState<ViewerRenderMode>(initialMode);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(asset.modelType !== 'unavailable');
  const [loadStage, setLoadStage] = useState<LoadStageState>(INITIAL_STAGE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState<number>(0);

  // Refs holding dynamically loaded monument camera presets & interior lighting helpers
  const presetsGetterRef = useRef<((shift: THREE.Vector3) => Record<string, CameraPresetPoint>) | undefined>(undefined);
  const requestRenderRef = useRef<(() => void) | null>(null);

  // Refs holding active Three.js objects so mode changes never reset camera or recreate renderer
  const sceneObjRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    modelGroup: THREE.Object3D | null;
    defaultCamPos: THREE.Vector3;
    defaultTarget: THREE.Vector3;
    frameDist: number;
    boxSize: THREE.Vector3;
  } | null>(null);

  const camTransitionRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(),
    target: new THREE.Vector3(),
  });

  // Apply Solid / Wireframe / Massing material mode in-place (camera stays 100% synced!)
  const applyRenderMode = (group: THREE.Object3D | null, mode: ViewerRenderMode) => {
    if (!group) return;
    group.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((raw) => {
        const mat = raw as THREE.MeshStandardMaterial;
        if (!mat || typeof mat.wireframe !== 'boolean') return;
        const origColor = mesh.userData.origColor ?? mat.color?.getHex() ?? 0xc8b5a0;
        const origRough = mesh.userData.origRoughness ?? 0.8;
        const origMetal = mesh.userData.origMetalness ?? 0.05;
        const origMap = (mesh.userData.origMap ?? null) as THREE.Texture | null;
        const origBumpMap = (mesh.userData.origBumpMap ?? null) as THREE.Texture | null;
        const origNormalMap = (mesh.userData.origNormalMap ?? null) as THREE.Texture | null;

        if (mode === 'wireframe') {
          mat.wireframe = true;
          mat.map = null;
          mat.bumpMap = null;
          mat.normalMap = null;
          mat.color.setHex(0xe07442);
          mat.roughness = 0.55;
          mat.metalness = 0.08;
          mat.emissive?.setHex(0x5a2310);
          mat.emissiveIntensity = 0.5;
        } else if (mode === 'massing') {
          mat.wireframe = false;
          mat.map = null;
          mat.bumpMap = null;
          mat.normalMap = null;
          mat.color.setHex(0xeae3da);
          mat.roughness = 0.9;
          mat.metalness = 0.02;
          mat.emissive?.setHex(0x000000);
          mat.emissiveIntensity = 0;
        } else {
          mat.wireframe = false;
          mat.map = origMap;
          mat.bumpMap = origBumpMap;
          mat.normalMap = origNormalMap;
          mat.color.setHex(origColor);
          mat.roughness = origRough;
          mat.metalness = origMetal;
          mat.emissive?.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
        mat.needsUpdate = true;
      });
    });
  };

  const renderModeRef = useRef<ViewerRenderMode>(renderMode);
  useEffect(() => {
    renderModeRef.current = renderMode;
    if (sceneObjRef.current?.modelGroup) {
      applyRenderMode(sceneObjRef.current.modelGroup, renderMode);
      requestRenderRef.current?.();
    }
  }, [renderMode]);

  const autoRotateRef = useRef<boolean>(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (sceneObjRef.current) {
      sceneObjRef.current.controls.autoRotate = autoRotate;
      if (autoRotate) {
        requestRenderRef.current?.();
      }
    }
  }, [autoRotate]);

  // Mount Three.js renderer asynchronously after initial paint so navigation opens immediately
  useEffect(() => {
    if (asset.modelType === 'unavailable' || !mountRef.current) {
      setLoading(false);
      setErrorMsg(null);
      presetsGetterRef.current = undefined;
      return;
    }

    const container = mountRef.current;
    presetsGetterRef.current = undefined;
    setLoading(true);
    setErrorMsg(null);
    setLoadStage(INITIAL_STAGE);

    let disposed = false;
    let rafId = 0;
    let afterDrawTimer = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let grid: THREE.GridHelper | null = null;
    let contactPlane: THREE.Mesh | null = null;
    let contactMat: THREE.MeshBasicMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let handleContextLost: ((e: Event) => void) | null = null;
    const ajantaLights: THREE.PointLight[] = [];

    const run = async () => {
      // Yield immediately before WebGL setup so the monument page & loading overlay paint on frame 1
      await yieldToMain();
      if (disposed) return;

      const isSw = detectSoftwareWebGL();
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSw,
          alpha: false,
          powerPreference: isSw ? 'default' : 'high-performance',
        });
      } catch {
        if (!disposed) {
          setErrorMsg('WebGL is unavailable in this browser or device. Try enabling hardware acceleration.');
          setLoading(false);
        }
        return;
      }

      if (disposed) {
        renderer.dispose();
        renderer = null;
        return;
      }

      renderer.setPixelRatio(isSw ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = !isSw;
      if (!isSw) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      applyTextureAnisotropy(renderer.capabilities.getMaxAnisotropy());
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 420);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'none';
      renderer.domElement.style.userSelect = 'none';
      container.replaceChildren(renderer.domElement);

      const scene = new THREE.Scene();
      const isCSMT = asset.proceduralModelId === 'csmt-mumbai';
      const isAjanta = asset.proceduralModelId === 'ajanta-caves';
      const isElephanta = asset.proceduralModelId === 'elephanta-caves';
      const isEllora = asset.proceduralModelId === 'ellora-caves-kailasa';
      renderer.toneMappingExposure = isEllora ? 1.18 : 1.12;
      const sceneBgHex = isEllora ? 0x6f7c88 : 0x1f1916;
      scene.background = new THREE.Color(sceneBgHex);
      scene.fog = new THREE.Fog(
        sceneBgHex,
        isCSMT ? 82 : isEllora ? 120 : isAjanta ? 95 : isElephanta ? 85 : 34,
        isCSMT ? 175 : isEllora ? 275 : isAjanta ? 225 : isElephanta ? 195 : 78
      );

      const camera = new THREE.PerspectiveCamera(
        36,
        (container.clientWidth || 640) / (container.clientHeight || 420),
        0.1,
        isAjanta || isEllora ? 280 : isElephanta ? 240 : isCSMT ? 220 : 160
      );

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableRotate = true;
      controls.enableZoom = true;
      controls.enablePan = true;
      controls.screenSpacePanning = true;
      controls.enableDamping = true;
      controls.dampingFactor = isSw ? 0.75 : 0.06;
      controls.rotateSpeed = 0.85;
      controls.zoomSpeed = 1.0;
      controls.panSpeed = 0.9;
      controls.minPolarAngle = 0.05;
      controls.maxPolarAngle = Math.PI * 0.85;
      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.minDistance = 2.0;
      controls.maxDistance = 80;
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      };
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 0.65;
      controls.addEventListener('start', () => {
        camTransitionRef.current.active = false;
        if (autoRotateRef.current && controls) {
          controls.autoRotate = false;
          setAutoRotate(false);
        }
        requestRenderRef.current?.();
      });

      // Golden-hour archival museum studio lighting (bright Sahyadri canyon daylight strictly for Ellora)
      const hemi = new THREE.HemisphereLight(
        isEllora ? 0xd9e8f6 : 0xfff5e6,
        isEllora ? 0x6b5d4f : 0x3f332c,
        isEllora ? 1.18 : 0.9
      );
      scene.add(hemi);

      const sun = new THREE.DirectionalLight(isEllora ? 0xfff1da : 0xffe6bf, isEllora ? 2.65 : 2.25);
      sun.position.set(isEllora ? 22 : 16, isEllora ? 30 : 22, isEllora ? 24 : 15);
      if (!isSw) {
        sun.castShadow = true;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        sun.shadow.camera.near = 4;
        sun.shadow.camera.far = isEllora ? 95 : 60;
        const d = isEllora ? 28 : 14;
        sun.shadow.camera.left = -d;
        sun.shadow.camera.right = d;
        sun.shadow.camera.top = d;
        sun.shadow.camera.bottom = -d;
        sun.shadow.bias = -0.0005;
        sun.shadow.normalBias = 0.025;
      }
      scene.add(sun);

      const rimLight = new THREE.DirectionalLight(isEllora ? 0xcce0f5 : 0x94b6dc, isEllora ? 0.95 : 0.78);
      rimLight.position.set(-18, isEllora ? 18 : 11, -16);
      scene.add(rimLight);

      const bounceFill = new THREE.DirectionalLight(isEllora ? 0xffe5c2 : 0xffcf99, isEllora ? 0.65 : 0.35);
      bounceFill.position.set(-16, isEllora ? 8 : 4, 18);
      scene.add(bounceFill);

      // Subtle studio floor grid & soft radial contact shadow grounding plane (hidden for Ellora natural canyon terrain)
      if (!isEllora) {
        grid = new THREE.GridHelper(48, 48, 0x624b3e, 0x302620);
        grid.position.y = -0.015;
        scene.add(grid);
      }

      const shadowTex = getContactShadowTexture();
      contactMat = new THREE.MeshBasicMaterial({
        map: shadowTex ?? undefined,
        transparent: true,
        opacity: shadowTex ? 0.65 : 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      contactPlane = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), contactMat);
      contactPlane.rotation.x = -Math.PI / 2;
      contactPlane.position.y = -0.005;
      scene.add(contactPlane);

      handleContextLost = (e: Event) => {
        e.preventDefault();
        if (!disposed) {
          setErrorMsg('WebGL rendering context was interrupted. Refresh or retry loading the viewer.');
        }
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      resizeObserver = new ResizeObserver(() => {
        if (disposed || !container || !renderer) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRenderRef.current?.();
      });
      resizeObserver.observe(container);

      // Yield before PMREM studio IBL convolution so shader compilation stays responsive
      await yieldToMain();
      if (disposed || !renderer) return;

      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        envRT = pmrem.fromScene(room, 0.04);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.76;
        room.dispose();
        pmrem.dispose();
      } catch {
        // Fallback gracefully on minimal WebGL drivers
      }

      if (disposed) return;

      const frameObject = (
        obj: THREE.Object3D,
        getPresets?: (shift: THREE.Vector3) => Record<string, CameraPresetPoint>,
        getInteriorLights?: (shift: THREE.Vector3) => InteriorLightSpec[]
      ) => {
        if (!renderer || !controls || !contactPlane) return;
        const box = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 1);
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        const dist = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.44;

        // Scale soft contact shadow plane cleanly to match complex footprint
        const foot = Math.max(size.x, size.z) * 1.42;
        contactPlane.scale.set(foot / 24, foot / 24, 1);

        // Dynamically fit shadow frustum so wide complexes never clip shadows
        if (!isSw) {
          const shadowHalf = THREE.MathUtils.clamp(Math.max(size.x, size.z) * 0.72, 10, 28);
          sun.shadow.camera.left = -shadowHalf;
          sun.shadow.camera.right = shadowHalf;
          sun.shadow.camera.top = shadowHalf;
          sun.shadow.camera.bottom = -shadowHalf;
          sun.shadow.camera.far = Math.max(60, dist * 2.5);
          sun.shadow.camera.updateProjectionMatrix();
        }

        const shift = obj.position.clone();
        if (getInteriorLights) {
          const specs = getInteriorLights(shift);
          const decay = isAjanta ? 1.8 : 1.7;
          specs.forEach((ls) => {
            const pl = new THREE.PointLight(ls.color, ls.intensity, ls.distance, decay);
            pl.position.set(...ls.position);
            scene.add(pl);
            ajantaLights.push(pl);
          });
        }

        presetsGetterRef.current = getPresets;
        const specialPresets = getPresets ? getPresets(shift) : null;
        const isoDefault = specialPresets?.iso ?? null;

        const defaultCamPos = isCSMT
          ? new THREE.Vector3(-29.5, 16.5, 37.5)
          : isoDefault
            ? new THREE.Vector3(...isoDefault.position)
            : new THREE.Vector3(
                center.x + dist * 0.76,
                center.y + dist * 0.54,
                center.z + dist * 0.94
              );
        const defaultTarget = isCSMT
          ? new THREE.Vector3(0, 5.2, 0.2)
          : isoDefault
            ? new THREE.Vector3(...isoDefault.target)
            : new THREE.Vector3(center.x, center.y * 0.85, center.z);

        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.minDistance =
          isAjanta || isElephanta || isEllora
            ? 0.85
            : isCSMT
              ? Math.max(2.5, maxDim * 0.08)
              : Math.max(1.5, maxDim * 0.16);
        controls.maxDistance = Math.max(36, maxDim * 3.8);
        controls.update();
        controls.saveState();

        sceneObjRef.current = {
          scene,
          camera,
          controls,
          renderer,
          modelGroup: obj,
          defaultCamPos,
          defaultTarget,
          frameDist: dist,
          boxSize: size.clone(),
        };
        camTransitionRef.current.active = false;
      };

      const startRenderLoop = () => {
        if (disposed || !renderer || !controls) return;
        const activeRenderer = renderer;
        const activeControls = controls;

        let loopActive = false;
        let renderDirty = false;
        let lastTime = performance.now();

        const scheduleNext = (cb: () => void) => {
          if (disposed) return;
          if (isSw) {
            const gl = activeRenderer.getContext() as WebGL2RenderingContext;
            const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
            gl.flush();
            if (!sync) {
              afterDrawTimer = window.setTimeout(cb, 65);
              return;
            }
            const poll = () => {
              if (disposed) {
                gl.deleteSync(sync);
                return;
              }
              const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
              if (status === gl.UNSIGNALED) {
                afterDrawTimer = window.setTimeout(poll, 5);
              } else {
                gl.deleteSync(sync);
                afterDrawTimer = window.setTimeout(cb, 50);
              }
            };
            afterDrawTimer = window.setTimeout(poll, 5);
          } else {
            rafId = requestAnimationFrame(cb);
          }
        };

        const tick = () => {
          if (disposed) return;
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min((now - lastTime) * 0.001, isSw ? 0.36 : 0.08);
          lastTime = now;

          const tr = camTransitionRef.current;
          if (tr.active) {
            if (isSw) {
              camera.position.copy(tr.camPos);
              activeControls.target.copy(tr.target);
              tr.active = false;
            } else {
              camera.position.x = THREE.MathUtils.damp(camera.position.x, tr.camPos.x, 7, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, tr.camPos.y, 7, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, tr.camPos.z, 7, dt);
              activeControls.target.x = THREE.MathUtils.damp(activeControls.target.x, tr.target.x, 7, dt);
              activeControls.target.y = THREE.MathUtils.damp(activeControls.target.y, tr.target.y, 7, dt);
              activeControls.target.z = THREE.MathUtils.damp(activeControls.target.z, tr.target.z, 7, dt);
              if (
                camera.position.distanceToSquared(tr.camPos) < 0.0025 &&
                activeControls.target.distanceToSquared(tr.target) < 0.0025
              ) {
                camera.position.copy(tr.camPos);
                activeControls.target.copy(tr.target);
                tr.active = false;
              }
            }
          }

          const controlsMoved = activeControls.update(dt);
          activeRenderer.render(scene, camera);

          const needsMoreFrames =
            renderDirty ||
            camTransitionRef.current.active ||
            activeControls.autoRotate ||
            controlsMoved;

          if (needsMoreFrames) {
            scheduleNext(tick);
          } else {
            loopActive = false;
          }
        };

        const requestRender = () => {
          if (disposed) return;
          renderDirty = true;
          if (!loopActive) {
            loopActive = true;
            lastTime = performance.now();
            rafId = requestAnimationFrame(tick);
          }
        };

        requestRenderRef.current = requestRender;
        activeControls.addEventListener('change', requestRender);

        // Initial synchronized frame
        activeControls.update(0);
        activeRenderer.render(scene, camera);
        if (activeControls.autoRotate) {
          loopActive = true;
          scheduleNext(tick);
        }
      };

      if (asset.modelUrl && asset.modelType === 'gltf') {
        setLoadStage({
          step: 2,
          total: 5,
          title: 'Loading External 3D Model',
          detail: 'Downloading verified GLTF/GLB reconstruction...',
        });
        try {
          const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
          if (disposed) return;
          const loader = new GLTFLoader();
          loader.load(
            asset.modelUrl,
            (gltf) => {
              if (disposed) return;
              const loaded = gltf.scene;
              const box = new THREE.Box3().setFromObject(loaded);
              const center = new THREE.Vector3();
              box.getCenter(center);
              loaded.position.x -= center.x;
              loaded.position.z -= center.z;
              loaded.position.y -= box.min.y;
              scene.add(loaded);
              frameObject(loaded);
              applyRenderMode(loaded, renderModeRef.current);
              startRenderLoop();
              setLoading(false);
            },
            undefined,
            () => {
              if (!disposed) {
                setErrorMsg('Failed to load the external 3D GLB model file.');
                setLoading(false);
              }
            }
          );
        } catch {
          if (!disposed) {
            setErrorMsg('Unable to initialize the external GLTF loader.');
            setLoading(false);
          }
        }
      } else if (asset.proceduralModelId) {
        try {
          const loadedAsset = await loadProceduralMonumentAsync(asset.proceduralModelId, {
            isCancelled: () => disposed,
            onProgress: (info) => {
              if (disposed) return;
              if (info.stage === 'cache') {
                setLoadStage({ step: 5, total: 5, title: 'Restoring Cached Model', detail: info.detail });
              } else if (info.stage === 'textures') {
                setLoadStage({ step: 2, total: 5, title: 'Preparing PBR Textures', detail: info.detail });
              } else if (info.stage === 'module') {
                setLoadStage({ step: 3, total: 5, title: 'Loading Monument Module', detail: info.detail });
              } else if (info.stage === 'geometry') {
                setLoadStage({ step: 4, total: 5, title: 'Constructing 3D Geometry', detail: info.detail });
              } else if (info.stage === 'finalize') {
                setLoadStage({ step: 5, total: 5, title: 'Finalizing Lighting & Shaders', detail: info.detail });
              }
            },
          });
          if (disposed || !loadedAsset) return;

          setLoadStage({
            step: 5,
            total: 5,
            title: 'Rendering Scene',
            detail: loadedAsset.fromCache
              ? 'Opening cached 3D reconstruction...'
              : 'Compiling shaders & framing monument...',
          });
          await yieldToMain();
          if (disposed) return;

          scene.add(loadedAsset.group);
          frameObject(loadedAsset.group, loadedAsset.getPresets, loadedAsset.getInteriorLights);
          applyRenderMode(loadedAsset.group, renderModeRef.current);
          startRenderLoop();
          setLoading(false);
        } catch {
          if (!disposed) {
            setErrorMsg('Unable to construct the procedural 3D geometry for this monument.');
            setLoading(false);
          }
        }
      } else {
        setLoading(false);
      }
    };

    void run();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(afterDrawTimer);
      requestRenderRef.current = null;
      resizeObserver?.disconnect();
      if (renderer && handleContextLost) {
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      }
      controls?.dispose();
      if (sceneObjRef.current?.modelGroup) {
        disposeObject3D(sceneObjRef.current.modelGroup);
      }
      ajantaLights.forEach((pl) => {
        sceneObjRef.current?.scene.remove(pl);
        pl.dispose();
      });
      ajantaLights.length = 0;
      if (grid) {
        grid.geometry.dispose();
        (grid.material as THREE.Material).dispose();
      }
      contactPlane?.geometry.dispose();
      contactMat?.dispose();
      envRT?.dispose();
      if (renderer) {
        renderer.renderLists?.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      }
      sceneObjRef.current = null;
    };
  }, [asset.monumentId, asset.modelUrl, asset.proceduralModelId, asset.modelType, retryNonce]);

  const handleResetCamera = () => {
    const ctx = sceneObjRef.current;
    if (!ctx) return;
    camTransitionRef.current.camPos.copy(ctx.defaultCamPos);
    camTransitionRef.current.target.copy(ctx.defaultTarget);
    camTransitionRef.current.active = true;
    requestRenderRef.current?.();
  };

  const handlePresetView = (
    view:
      | 'front'
      | 'rear'
      | 'left'
      | 'right'
      | 'side'
      | 'iso'
      | 'dome'
      | 'facade'
      | 'cave1'
      | 'cave26'
      | 'chaitya'
      | 'vihara'
      | 'trimurti'
      | 'trimurti-detail'
      | 'mandapa'
      | 'lingam'
      | 'umamaheshvara'
      | 'sculptures'
      | 'nandi'
      | 'temple'
      | 'elephants'
      | 'interior'
  ) => {
    const ctx = sceneObjRef.current;
    if (!ctx) return;
    ctx.controls.autoRotate = false;
    setAutoRotate(false);
    const t = ctx.defaultTarget;
    const d = ctx.frameDist;
    const s = ctx.boxSize;
    const nextPos = new THREE.Vector3().copy(ctx.defaultCamPos);
    const nextTarget = new THREE.Vector3().copy(t);

    if (asset.proceduralModelId === 'csmt-mumbai') {
      // Dedicated framing preserving full building, dome, Statue of Progress & railway shed
      if (view === 'front') {
        nextTarget.set(0, 5.3, 1.5);
        nextPos.set(0, 11.2, 48.0);
      } else if (view === 'rear') {
        nextTarget.set(0.4, 4.9, -1.5);
        nextPos.set(-1.2, 15.6, -49.5);
      } else if (view === 'left') {
        nextTarget.set(0, 5.0, 0.0);
        nextPos.set(-48.0, 12.6, 0.5);
      } else if (view === 'right' || view === 'side') {
        nextTarget.set(0, 5.0, 0.0);
        nextPos.set(48.0, 12.6, 0.5);
      } else if (view === 'dome') {
        nextTarget.set(0, 9.4, 2.65);
        nextPos.set(8.6, 11.0, 13.6);
      } else if (view === 'facade') {
        nextTarget.set(0, 4.0, 5.5);
        nextPos.set(5.4, 5.0, 20.5);
      } else {
        // Front-left isometric 3/4 default
        nextTarget.set(0, 5.2, 0.2);
        nextPos.set(-29.5, 16.5, 37.5);
      }
    } else if (
      presetsGetterRef.current &&
      (asset.proceduralModelId === 'ajanta-caves' ||
        asset.proceduralModelId === 'elephanta-caves' ||
        asset.proceduralModelId === 'ellora-caves-kailasa')
    ) {
      const shift = ctx.modelGroup ? ctx.modelGroup.position.clone() : new THREE.Vector3();
      const presets = presetsGetterRef.current(shift);
      const picked = presets[view] ?? presets.iso;
      nextPos.set(...picked.position);
      nextTarget.set(...picked.target);
    } else if (view === 'front') {
      nextPos.set(t.x, t.y + d * 0.22, t.z + d * 1.12);
    } else if (view === 'rear') {
      nextPos.set(t.x, t.y + d * 0.28, t.z - d * 1.12);
    } else if (view === 'left') {
      nextPos.set(t.x - d * 1.15, t.y + d * 0.24, t.z);
    } else if (view === 'right' || view === 'side') {
      nextPos.set(t.x + d * 1.15, t.y + d * 0.24, t.z);
    } else if (view === 'dome') {
      nextTarget.set(0, s.y * 0.72, s.z * 0.14);
      nextPos.set(s.x * 0.28, s.y * 0.79, s.z * 0.5);
    } else if (view === 'facade') {
      nextTarget.set(0, s.y * 0.36, s.z * 0.26);
      nextPos.set(s.x * 0.16, s.y * 0.4, s.z * 1.05);
    }

    camTransitionRef.current.camPos.copy(nextPos);
    camTransitionRef.current.target.copy(nextTarget);
    camTransitionRef.current.active = true;
    requestRenderRef.current?.();
  };

  const handleZoom = (factor: number) => {
    const ctx = sceneObjRef.current;
    if (!ctx) return;
    camTransitionRef.current.active = false;
    const offset = ctx.camera.position.clone().sub(ctx.controls.target);
    const nextLen = THREE.MathUtils.clamp(
      offset.length() * factor,
      ctx.controls.minDistance,
      ctx.controls.maxDistance
    );
    offset.setLength(nextLen);
    ctx.camera.position.copy(ctx.controls.target).add(offset);
    ctx.controls.update();
    requestRenderRef.current?.();
  };

  const handleToggleFullscreen = async () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (wrapperRef.current?.requestFullscreen && next) {
      try {
        await wrapperRef.current.requestFullscreen();
      } catch {
        // Iframe policy may block native fullscreen; CSS fullscreen fallback stays active
      }
    } else if (document.fullscreenElement && !next) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
    }
  };

  // Explicit Unavailable state (never renders a substitute monument's 3D model!)
  if (asset.modelType === 'unavailable') {
    return (
      <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-gradient-to-br from-[#f6ece4] to-[#ede0d6] dark:from-[#211a16] dark:to-[#181310] p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[340px]">
        <div className="w-16 h-16 rounded-2xl bg-[#fff8f3] dark:bg-[#2c221d] border border-[#dec0b7] dark:border-[#4d3c34] flex items-center justify-center text-[#9f3c16] dark:text-[#ff8b66] mb-4 shadow-sm">
          <Compass className="w-8 h-8" />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#85513e] dark:text-[#e6b8a2] mb-2">
          3D Model Unavailable
        </span>
        <h3 className="font-serif text-xl md:text-2xl font-bold text-[#1d1b18] dark:text-[#f5ede7] max-w-md">
          No verified 3D asset assigned to {monumentName} yet
        </h3>
        <p className="text-sm text-[#57423b] dark:text-[#d6c6be] max-w-lg mt-2.5 leading-relaxed">
          {asset.modelNote}
        </p>
        <div className="mt-5 px-4 py-2 rounded-lg bg-[#fff8f3]/80 dark:bg-[#2a211c] border border-[#dec0b7]/80 dark:border-[#46362e] text-xs text-[#57423b] dark:text-[#d6c6be]">
          Required next step: attach a verified monument-specific <code className="font-mono font-semibold text-[#9f3c16] dark:text-[#ff9c7d]">.glb/.gltf</code> scan or licensed architectural reconstruction to <code className="font-mono font-semibold">{asset.monumentId}</code>.
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={`rounded-2xl overflow-hidden border border-[#dec0b7] dark:border-[#43352f] bg-[#1b1613] shadow-lg flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-[1200] rounded-none border-0' : 'relative'
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#241d19] border-b border-white/10">
        {/* Synchronized Render Modes */}
        <div className="flex items-center gap-1 bg-black/30 p-1 rounded-lg" role="tablist" aria-label="3D view modes">
          <button
            type="button"
            role="tab"
            aria-selected={renderMode === 'solid'}
            onClick={() => setRenderMode('solid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              renderMode === 'solid'
                ? 'bg-[#9f3c16] text-white shadow-sm'
                : 'text-[#d9cbc3] hover:text-white hover:bg-white/10'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>Solid 3D</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={renderMode === 'wireframe'}
            onClick={() => setRenderMode('wireframe')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              renderMode === 'wireframe'
                ? 'bg-[#9f3c16] text-white shadow-sm'
                : 'text-[#d9cbc3] hover:text-white hover:bg-white/10'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Wireframe</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={renderMode === 'massing'}
            onClick={() => setRenderMode('massing')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              renderMode === 'massing'
                ? 'bg-[#9f3c16] text-white shadow-sm'
                : 'text-[#d9cbc3] hover:text-white hover:bg-white/10'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Massing</span>
          </button>
        </div>

        {/* Camera & Viewport Controls */}
        <div className="flex items-center gap-1">
          <div className="hidden md:flex items-center gap-0.5 mr-1 bg-black/25 p-0.5 rounded-md">
            {(asset.proceduralModelId === 'csmt-mumbai'
              ? ([
                  ['front', 'Front'],
                  ['rear', 'Rear'],
                  ['left', 'Left'],
                  ['right', 'Right'],
                  ['iso', 'Iso'],
                  ['dome', 'Dome'],
                  ['facade', 'Facade'],
                ] as const)
              : asset.proceduralModelId === 'ajanta-caves'
                ? ([
                    ['front', 'Overview'],
                    ['iso', 'Iso'],
                    ['side', 'Side'],
                    ['rear', 'Rear'],
                    ['cave1', 'Cave 1'],
                    ['cave26', 'Cave 26'],
                    ['chaitya', 'Chaitya'],
                    ['vihara', 'Vihara'],
                  ] as const)
                : asset.proceduralModelId === 'elephanta-caves'
                  ? ([
                      ['front', 'Overview'],
                      ['iso', 'Iso'],
                      ['side', 'Side'],
                      ['rear', 'Rear'],
                      ['cave1', 'Cave 1'],
                      ['trimurti', 'Trimurti'],
                      ['trimurti-detail', 'Faces'],
                      ['mandapa', 'Mandapa'],
                      ['lingam', 'Lingam'],
                      ['umamaheshvara', 'Kailasa'],
                      ['sculptures', 'Sculptures'],
                    ] as const)
                  : asset.proceduralModelId === 'ellora-caves-kailasa'
                    ? ([
                        ['iso', 'Overview'],
                        ['front', 'Front'],
                        ['left', 'Left'],
                        ['side', 'Right'],
                        ['rear', 'Rear'],
                        ['temple', 'Temple'],
                        ['nandi', 'Nandi'],
                        ['elephants', 'Elephants'],
                        ['interior', 'Interior'],
                        ['sculptures', 'Sculptures'],
                      ] as const)
                    : ([
                        ['front', 'Front'],
                        ['side', 'Side'],
                        ['iso', 'Iso'],
                      ] as const)
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => handlePresetView(key)}
                className="px-2 py-1 rounded text-[11px] font-medium text-[#d9cbc3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleZoom(0.8)}
            title="Zoom In"
            aria-label="Zoom in"
            className="p-2 rounded-lg text-[#e8dbd3] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.25)}
            title="Zoom Out"
            aria-label="Zoom out"
            className="p-2 rounded-lg text-[#e8dbd3] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? 'Pause Auto-Rotate' : 'Start Auto-Rotate'}
            aria-label={autoRotate ? 'Pause auto-rotate' : 'Start auto-rotate'}
            className="p-2 rounded-lg text-[#e8dbd3] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            title="Reset Camera View"
            aria-label="Reset camera view"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#e8dbd3] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="p-2 rounded-lg text-[#e8dbd3] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className={`relative w-full ${isFullscreen ? 'flex-1 min-h-0' : 'h-[360px] sm:h-[440px] lg:h-[480px]'}`}>
        <div
          ref={mountRef}
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D reconstruction of ${monumentName}`}
        />

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1b1613]/95 text-[#f3e9e1] px-6 text-center">
            <div className="w-full max-w-sm rounded-2xl border border-[#4a3930] bg-[#241d19] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-center gap-2.5 text-[#ff9c7d]">
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
                  Step {loadStage.step} of {loadStage.total}
                </span>
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-lg font-bold text-[#faf4ef] leading-snug">
                  {monumentName}
                </h4>
                <p className="text-xs font-semibold text-[#e8b49a]">{loadStage.title}</p>
                <p className="text-xs text-[#cbbab0] min-h-[1rem]">{loadStage.detail}</p>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#362b25] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#bf542c] transition-all duration-300 ease-out"
                  style={{ width: `${Math.round((loadStage.step / loadStage.total) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1f1916]/95 text-center p-6 gap-3">
            <AlertTriangle className="w-8 h-8 text-amber-400" />
            <p className="text-sm font-semibold text-white">3D Viewer Notice</p>
            <p className="text-xs text-[#d6c6be] max-w-md">{errorMsg}</p>
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Loading</span>
            </button>
          </div>
        )}

        {/* Hint pill bottom-left (solid surface, zero CSS blur over WebGL) */}
        {!loading && !errorMsg && (
          <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-[#1b1613]/85 border border-white/10 text-[11px] text-[#e9dcd4]">
            Drag to orbit • Scroll / Pinch to zoom • Right-drag to pan
          </div>
        )}
      </div>

      {/* Honest Accuracy Disclosure Banner */}
      <div className="px-4 py-2.5 bg-[#241d19] border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#d9cbc3]">
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            {asset.modelAccuracy === 'illustrative_reconstruction'
              ? 'Illustrative Architectural Reconstruction — Not a LiDAR / Photogrammetry Scan.'
              : 'Verified 3D Scan / GLTF Model.'}
          </span>
        </div>
        <span className="text-[#b8a59b] hidden md:inline">
          Camera stays synchronized across Solid, Wireframe & Massing views
        </span>
      </div>
    </div>
  );
};
