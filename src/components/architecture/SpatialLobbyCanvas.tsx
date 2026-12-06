import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Exhibition } from '../../types/museum';
import { probeWebGLCapabilities } from '../../lib/webgl/detectWebGL';

interface SpatialLobbyCanvasProps {
  exhibitions: Exhibition[];
  visitedIds: string[];
  reducedMotion: boolean;
  onSelectExhibition: (slug: string) => void;
}

const _vec3 = new THREE.Vector3();

export function SpatialLobbyCanvas({
  exhibitions,
  visitedIds,
  reducedMotion,
  onSelectExhibition,
}: SpatialLobbyCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredExh, setHoveredExh] = useState<Exhibition | null>(null);
  const [corridorDepth, setCorridorDepth] = useState(0); // 0 to 1 normalized position along colonnade
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const onSelectRef = useRef(onSelectExhibition);
  onSelectRef.current = onSelectExhibition;
  const targetDepthRef = useRef(0);
  const yawOffsetRef = useRef(0);

  useEffect(() => {
    targetDepthRef.current = corridorDepth;
  }, [corridorDepth]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = probeWebGLCapabilities();
    if (!available) {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090909);
    scene.fog = new THREE.FogExp2(0x090909, 0.038);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 140);
    camera.position.set(0, 2.4, 14);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Shared materials
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x1d1c19,
      roughness: 0.85,
      metalness: 0.08,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x101010,
      roughness: 0.22,
      metalness: 0.2,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xb39a70,
      roughness: 0.35,
      metalness: 0.85,
    });

    // Monumental floor & ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 90), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -18;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(24, 90), stoneMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 11.5, -18);
    scene.add(ceiling);

    // Side walls
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 12, 90), stoneMat);
    leftWall.position.set(-9.5, 6, -18);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 12, 90), stoneMat);
    rightWall.position.set(9.5, 6, -18);
    scene.add(rightWall);

    // Instanced monumental columns along both sides
    const colGeo = new THREE.CylinderGeometry(0.42, 0.48, 11.2, 16);
    const colCount = 16;
    const columns = new THREE.InstancedMesh(colGeo, stoneMat, colCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 8; i++) {
      const z = 8 - i * 7.2;
      dummy.position.set(-6.4, 5.6, z);
      dummy.updateMatrix();
      columns.setMatrixAt(i * 2, dummy.matrix);

      dummy.position.set(6.4, 5.6, z);
      dummy.updateMatrix();
      columns.setMatrixAt(i * 2 + 1, dummy.matrix);
    }
    columns.computeBoundingSphere();
    scene.add(columns);

    // Coffered ceiling beams
    const beamGeo = new THREE.BoxGeometry(18.4, 0.7, 0.8);
    const beams = new THREE.InstancedMesh(beamGeo, stoneMat, 8);
    for (let i = 0; i < 8; i++) {
      dummy.position.set(0, 11.1, 8 - i * 7.2);
      dummy.updateMatrix();
      beams.setMatrixAt(i, dummy.matrix);
    }
    beams.computeBoundingSphere();
    scene.add(beams);

    // Lighting
    const hemi = new THREE.HemisphereLight(0x4a453e, 0x0b0a09, 0.7);
    scene.add(hemi);

    const centralKey = new THREE.DirectionalLight(0xf2e4cc, 1.15);
    centralKey.position.set(2, 10, 16);
    scene.add(centralKey);

    // Clickable Exhibition Portals (10 core rooms + optional 11th secret door)
    const interactiveProxies: THREE.Mesh[] = [];
    const portalGlowMaterials: THREE.MeshBasicMaterial[] = [];

    exhibitions.forEach((exh, index) => {
      const isLast = Boolean(exh.isLastRoom);
      const isSecret = Boolean(exh.isSecretRoom);
      const side = index % 2 === 0 ? -1 : 1;
      const pairIndex = Math.floor(index / 2);
      const z = isLast ? -46 : isSecret ? -39 : 4.5 - pairIndex * 9.5;
      const x = isLast ? 0 : isSecret ? -8.9 : side * 8.9;

      const portalGroup = new THREE.Group();
      portalGroup.position.set(x, 0, z);
      if (!isLast) {
        portalGroup.rotation.y = isSecret || side === -1 ? Math.PI / 2 : -Math.PI / 2;
      }

      const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.0, 0.5), stoneMat);
      frameLeft.position.set(-1.55, 2.5, 0);
      portalGroup.add(frameLeft);

      const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.0, 0.5), stoneMat);
      frameRight.position.set(1.55, 2.5, 0);
      portalGroup.add(frameRight);

      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.4, 0.55), stoneMat);
      frameTop.position.set(0, 5.15, 0);
      portalGroup.add(frameTop);

      const accentBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.6), goldMat);
      accentBar.position.set(0, 4.92, 0.04);
      portalGroup.add(accentBar);

      const isVisited = visitedIds.includes(exh.id);
      const tintColor = new THREE.Color(exh.environmentConfig.lightTintHex || '#B39A70');
      const glowColor = isLast
        ? new THREE.Color(0xf2efea)
        : isSecret
          ? new THREE.Color(0xb39a70)
          : isVisited
            ? tintColor
            : tintColor.clone().multiplyScalar(0.62);

      const glowMat = new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: isLast ? 0.85 : isSecret ? 0.72 : isVisited ? 0.68 : 0.38,
      });
      portalGlowMaterials.push(glowMat);

      const doorwayPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 4.75), glowMat);
      doorwayPlane.position.set(0, 2.4, -0.05);
      portalGroup.add(doorwayPlane);

      // Invisible raycast proxy
      const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
      const proxy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.2, 1.0), proxyMat);
      proxy.position.set(0, 2.6, 0.2);
      proxy.userData = { exhibition: exh, glowMat, baseOpacity: glowMat.opacity };
      portalGroup.add(proxy);
      interactiveProxies.push(proxy);

      scene.add(portalGroup);
    });

    // Dust motes
    const dustCount = isSoftwareGl ? 80 : 220;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = Math.random() * 10 + 0.5;
      dustPos[i * 3 + 2] = 12 - Math.random() * 58;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe7e0d4,
      size: 0.04,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Raycasting & pointer look
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let activeHoverProxy: THREE.Mesh | null = null;
    let lastMoveTime = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragMoved = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 4) dragMoved = true;
        yawOffsetRef.current = THREE.MathUtils.clamp(yawOffsetRef.current + dx * 0.0035, -0.55, 0.55);
        dragStartX = e.clientX;
      }

      const now = performance.now();
      if (now - lastMoveTime < 45) return;
      lastMoveTime = now;

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveProxies, false);

      if (activeHoverProxy) {
        const gm = activeHoverProxy.userData.glowMat as THREE.MeshBasicMaterial;
        gm.opacity = activeHoverProxy.userData.baseOpacity as number;
        activeHoverProxy = null;
      }

      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        activeHoverProxy = hitMesh;
        const gm = hitMesh.userData.glowMat as THREE.MeshBasicMaterial;
        gm.opacity = 0.95;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredExh(hitMesh.userData.exhibition as Exhibition);
      } else {
        renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
        setHoveredExh(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = !dragMoved;
      isDragging = false;
      if (!wasClick) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveProxies, false);
      if (hits.length > 0) {
        const exh = hits[0].object.userData.exhibition as Exhibition;
        onSelectRef.current(exh.slug);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      e.preventDefault();
      setCorridorDepth((prev) => THREE.MathUtils.clamp(prev + e.deltaY * 0.0008, 0, 1));
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('wheel', onWheel, { passive: false });

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const targetZ = 14 - targetDepthRef.current * 44;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3.5, delta);

      const lookX = Math.sin(yawOffsetRef.current) * 8;
      const lookZ = camera.position.z - Math.cos(yawOffsetRef.current) * 14;
      _vec3.set(lookX, 2.5, lookZ);
      camera.lookAt(_vec3);

      if (!reducedMotion) {
        dust.position.y = Math.sin(elapsed * 0.25) * 0.18;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('wheel', onWheel);
      canvasEl.removeEventListener('webglcontextlost', handleLost);
      envTex.dispose();
      stoneMat.dispose();
      floorMat.dispose();
      goldMat.dispose();
      colGeo.dispose();
      beamGeo.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      portalGlowMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      if (canvasEl.parentNode === container) container.removeChild(canvasEl);
    };
  }, [exhibitions, visitedIds, reducedMotion]);

  if (webglUnavailable) {
    return (
      <div className="relative w-full border border-[#282724] bg-[#11100F] p-8 sm:p-12">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B39A70] mb-3">
          2.5D Architectural Colonnade
        </p>
        <p className="text-sm text-[#E7E0D4]/80 mb-8 max-w-xl">
          Your device rendered the museum in low-overhead architectural mode. Select any illuminated doorway below to enter.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {exhibitions.map((exh) => (
            <button
              key={exh.id}
              type="button"
              onClick={() => onSelectExhibition(exh.slug)}
              className="group text-left border border-[#282724] bg-[#090909] p-5 hover:border-[#B39A70]/70 transition-colors"
            >
              <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#77736B]">
                {exh.roomNumber}
              </span>
              <span className="mt-2 block font-display text-xl text-[#F2EFEA] group-hover:text-[#B39A70] transition-colors">
                {exh.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[540px] sm:h-[600px] border border-[#282724] bg-[#090909] overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      {/* Top minimal orientation cue */}
      <div className="pointer-events-none absolute top-5 left-6 right-6 flex items-center justify-between text-xs">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#77736B]">
          Grand Hall · Drag to look · Scroll or slide to walk
        </span>
        <span className="font-mono text-[11px] tabular-nums text-[#77736B]">
          {Math.round(corridorDepth * 100)}% down corridor
        </span>
      </div>

      {/* Hover Portal Plaque */}
      {hoveredExh && (
        <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 w-[90%] max-w-md border border-[#B39A70]/50 bg-[#090909]/92 px-6 py-4 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B39A70]">
            {hoveredExh.roomNumber} · {hoveredExh.themeTag}
          </p>
          <p className="font-display text-2xl text-[#F2EFEA] mt-1">{hoveredExh.title}</p>
          <p className="text-xs text-[#E7E0D4]/75 mt-1">{hoveredExh.subtitle}</p>
        </div>
      )}

      {/* Corridor Walk Slider */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[88%] max-w-lg flex items-center gap-4 bg-[#141414]/90 border border-[#282724] px-5 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] whitespace-nowrap">
          Entrance
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={corridorDepth}
          onChange={(e) => setCorridorDepth(parseFloat(e.target.value))}
          aria-label="Walk along the museum corridor"
          className="w-full accent-[#B39A70] cursor-pointer"
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] whitespace-nowrap">
          Last Room
        </span>
      </div>
    </div>
  );
}
