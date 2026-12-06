import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { motion } from 'motion/react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';
import { probeWebGLCapabilities } from '../../lib/webgl/detectWebGL';

const _vec3 = new THREE.Vector3();

export function ThresholdScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const enterMuseum = useMuseumStore((s) => s.enterMuseum);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const visitedCount = useMuseumStore((s) => s.progress.visitedExhibitions.length);

  const [withSound, setWithSound] = useState(true);
  const [entering, setEntering] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [lineStep, setLineStep] = useState(0);
  const enteringRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setLineStep(3);
      return;
    }
    const t1 = window.setTimeout(() => setLineStep(1), 500);
    const t2 = window.setTimeout(() => setLineStep(2), 2100);
    const t3 = window.setTimeout(() => setLineStep(3), 3600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = probeWebGLCapabilities();
    if (!available) {
      setWebglFallback(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090909);
    scene.fog = new THREE.FogExp2(0x090909, 0.085);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.85, 11.5);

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

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Architectural stone & bronze materials
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x1a1917,
      roughness: 0.88,
      metalness: 0.06,
    });
    const darkMarbleMat = new THREE.MeshStandardMaterial({
      color: 0x101010,
      roughness: 0.25,
      metalness: 0.15,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x6b5a3e,
      roughness: 0.38,
      metalness: 0.82,
    });
    const innerGlowMat = new THREE.MeshBasicMaterial({
      color: 0xe7d6b8,
    });

    // Reflective obsidian floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), darkMarbleMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Monumental Doorway Group (multi-part architectural composition)
    const portalGroup = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 2.2), stoneMat);
    plinth.position.set(0, 0.11, 0);
    portalGroup.add(plinth);

    const leftPilaster = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.6, 1.3), stoneMat);
    leftPilaster.position.set(-2.3, 3.4, 0);
    portalGroup.add(leftPilaster);

    const rightPilaster = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.6, 1.3), stoneMat);
    rightPilaster.position.set(2.3, 3.4, 0);
    portalGroup.add(rightPilaster);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.05, 1.45), stoneMat);
    lintel.position.set(0, 6.95, 0);
    portalGroup.add(lintel);

    const upperWall = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 0.8), stoneMat);
    upperWall.position.set(0, 12.2, -0.35);
    portalGroup.add(upperWall);

    // Light seam behind the doors
    const lightPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 6.2), innerGlowMat);
    lightPlane.position.set(0, 3.3, -0.45);
    portalGroup.add(lightPlane);

    // Pivoting monumental bronze-clad doors (slightly ajar so light leaks through)
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-1.62, 0.22, 0.1);
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 6.18, 0.18), bronzeMat);
    leftDoor.position.set(0.78, 3.09, 0);
    leftDoorPivot.add(leftDoor);
    leftDoorPivot.rotation.y = 0.08;
    portalGroup.add(leftDoorPivot);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(1.62, 0.22, 0.1);
    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 6.18, 0.18), bronzeMat);
    rightDoor.position.set(-0.78, 3.09, 0);
    rightDoorPivot.add(rightDoor);
    rightDoorPivot.rotation.y = -0.08;
    portalGroup.add(rightDoorPivot);

    scene.add(portalGroup);

    // Lighting
    const hemi = new THREE.HemisphereLight(0x2d2b28, 0x080808, 0.55);
    scene.add(hemi);

    const seamLight = new THREE.SpotLight(0xf3dec0, 22, 24, Math.PI / 4, 0.85, 1.6);
    seamLight.position.set(0, 3.8, -1.6);
    seamLight.target.position.set(0, 0.2, 8);
    scene.add(seamLight);
    scene.add(seamLight.target);

    const rimLight = new THREE.DirectionalLight(0x8c8478, 0.65);
    rimLight.position.set(-5, 8, 6);
    scene.add(rimLight);

    // Subtle floating dust particles
    const dustCount = isSoftwareGl ? 70 : 180;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 14;
      dustPositions[i * 3 + 1] = Math.random() * 7 + 0.3;
      dustPositions[i * 3 + 2] = Math.random() * 12 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe7e0d4,
      size: 0.032,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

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
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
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

      if (!reducedMotion) {
        dustPoints.rotation.y = elapsed * 0.012;
      }

      if (enteringRef.current) {
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 1.5, 2.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.1, 2.2, delta);
        leftDoorPivot.rotation.y = THREE.MathUtils.damp(leftDoorPivot.rotation.y, 1.15, 2.4, delta);
        rightDoorPivot.rotation.y = THREE.MathUtils.damp(rightDoorPivot.rotation.y, -1.15, 2.4, delta);
        seamLight.intensity = THREE.MathUtils.damp(seamLight.intensity, 48, 2.0, delta);
      } else if (!reducedMotion) {
        const targetX = Math.sin(elapsed * 0.18) * 0.35;
        const targetY = 1.85 + Math.cos(elapsed * 0.22) * 0.08;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 1.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 1.5, delta);
      }

      _vec3.set(0, 2.8, 0);
      camera.lookAt(_vec3);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      envTex.dispose();
      stoneMat.dispose();
      darkMarbleMat.dispose();
      bronzeMat.dispose();
      innerGlowMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  const handleEnter = (soundEnabled: boolean) => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    setEntering(true);
    window.setTimeout(() => {
      enterMuseum(soundEnabled);
    }, reducedMotion ? 100 : 1200);
  };

  return (
    <section
      aria-label="The Threshold"
      className="relative min-h-screen w-full overflow-hidden bg-[#090909] flex flex-col justify-between"
    >
      {/* 3D WebGL Architectural Canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Graceful 2.5D Fallback when WebGL unavailable */}
      {webglFallback && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#090909] via-[#121110] to-[#090909]"
        >
          <div className="relative w-64 sm:w-80 h-[62vh] border border-[#282724] bg-[#0D0C0B] flex items-center justify-center">
            <div className="w-[2px] h-full bg-gradient-to-b from-transparent via-[#E7E0D4]/65 to-transparent shadow-[0_0_60px_14px_rgba(179,154,112,0.22)]" />
          </div>
        </div>
      )}

      {/* Atmospheric vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-[#090909]/80"
      />

      {/* Top minimal utility strip */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-12 pt-7">
        <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#77736B]">
          Archive 00 · The Threshold
        </span>
        <button
          type="button"
          onClick={() => enterMuseum(false)}
          className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#77736B] hover:text-[#E7E0D4] transition-colors py-2 px-3"
        >
          Skip intro
        </button>
      </div>

      {/* Central Poetic Inscription */}
      <div
        className={`relative z-10 mx-auto max-w-2xl px-6 text-center transition-opacity duration-1000 ${
          entering ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#B39A70] mb-8">
          The Museum of Unlived Lives
        </p>

        <motion.h1
          initial={reducedMotion ? false : { opacity: 0, filter: 'blur(6px)' }}
          animate={{
            opacity: lineStep >= 1 ? 1 : 0,
            filter: lineStep >= 1 ? 'blur(0px)' : 'blur(6px)',
          }}
          transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-3xl sm:text-5xl md:text-[3.5rem] font-light leading-[1.18] tracking-[0.01em] text-[#F2EFEA]"
        >
          Somewhere, there is a version of you who{' '}
          <em className="italic font-light">chose differently.</em>
        </motion.h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, filter: 'blur(4px)' }}
          animate={{
            opacity: lineStep >= 2 ? 1 : 0,
            filter: lineStep >= 2 ? 'blur(0px)' : 'blur(4px)',
          }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 font-poetic italic text-2xl sm:text-3xl text-[#E7E0D4]/80"
        >
          That life is still happening.
        </motion.p>

        {/* Entrance Action & Sound Consent */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: lineStep >= 3 ? 1 : 0 }}
          transition={{ duration: 1.0 }}
          className="mt-12 flex flex-col items-center gap-6"
        >
          <button
            type="button"
            onClick={() => handleEnter(withSound)}
            className="group relative inline-flex items-center gap-4 border border-[#B39A70]/60 bg-[#090909]/70 px-10 py-4 font-mono text-xs uppercase tracking-[0.28em] text-[#F2EFEA] transition-all duration-300 hover:border-[#B39A70] hover:bg-[#141414]"
          >
            <span>ENTER THE MUSEUM</span>
            <ArrowRight className="w-4 h-4 text-[#B39A70] transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#77736B]">
            <button
              type="button"
              onClick={() => setWithSound((v) => !v)}
              aria-pressed={withSound}
              className="inline-flex items-center gap-2 hover:text-[#E7E0D4] transition-colors py-1.5 px-2"
            >
              {withSound ? (
                <Volume2 className="w-3.5 h-3.5 text-[#B39A70]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#77736B]" />
              )}
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                {withSound ? 'Sound: On' : 'Sound: Off'}
              </span>
            </button>

            {visitedCount > 0 && (
              <button
                type="button"
                onClick={() => enterMuseum(withSound)}
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] hover:text-[#E7E0D4] transition-colors py-1.5 px-2"
              >
                Resume ({visitedCount} seen)
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom quiet note */}
      <div className="relative z-10 px-6 pb-8 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
          Fictional rooms · No account needed
        </p>
      </div>
    </section>
  );
}
