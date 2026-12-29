import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createSharedPodAssets,
  createSplittableHeroPod,
} from '../three/createCardamomPod3D';
import {
  createKodamaParcel3D,
  HERO_POD_HANDOFF_BURST,
} from '../three/createParcel3D';
import {
  createStudioHDRIEnvironment,
  loadStudioHDRIEnvironment,
} from '../three/textureGenerators';
import { assetUrl } from '../utils/assetUrl';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface KodamaStage3DProps {
  onLoadProgress?: (percent: number) => void;
  onSceneReady?: () => void;
}

export const KodamaStage3D: React.FC<KodamaStage3DProps> = ({
  onLoadProgress,
  onSceneReady,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const onLoadProgressRef = useRef(onLoadProgress);
  const onSceneReadyRef = useRef(onSceneReady);

  useEffect(() => {
    onLoadProgressRef.current = onLoadProgress;
  }, [onLoadProgress]);

  useEffect(() => {
    onSceneReadyRef.current = onSceneReady;
  }, [onSceneReady]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      onLoadProgressRef.current?.(100);
      onSceneReadyRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);

    const scene = new THREE.Scene();

    let currentEnvTarget: THREE.WebGLRenderTarget | null = createStudioHDRIEnvironment(renderer);
    scene.environment = currentEnvTarget.texture;
    scene.environmentIntensity = 0.58;
    scene.environmentRotation.y = 0.55;

    let glbFrac = 0;
    let hdriLoaded = false;
    let readyFired = false;
    let readyRaf1 = 0;
    let readyRaf2 = 0;
    const emitProgress = () => {
      onLoadProgressRef.current?.(Math.round(glbFrac * 84 + (hdriLoaded ? 6 : 0)));
    };

    const cancelHDRI = loadStudioHDRIEnvironment(
      renderer,
      assetUrl('images/textures/studio.hdr'),
      (realTarget) => {
        if (currentEnvTarget) {
          currentEnvTarget.texture.dispose();
          currentEnvTarget.dispose();
        }
        currentEnvTarget = realTarget;
        scene.environment = realTarget.texture;
        hdriLoaded = true;
        if (!readyFired) emitProgress();
      }
    );

    const camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.set(0, 0.06, 7.6);

    // Calibrated raking macro studio rig (crisp paper creases, pod ribs & grounded shadows!)
    const keyLight = new THREE.DirectionalLight(0xfff7ea, 2.2);
    keyLight.position.set(-5.2, 4.4, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    const shBounds = 7.0;
    keyLight.shadow.camera.left = -shBounds;
    keyLight.shadow.camera.right = shBounds;
    keyLight.shadow.camera.top = shBounds;
    keyLight.shadow.camera.bottom = -shBounds;
    keyLight.shadow.bias = -0.00015;
    keyLight.shadow.normalBias = 0.006;
    keyLight.shadow.radius = 2.4;
    scene.add(keyLight);

    // Cool soft side fill preserving crease modeling on scaled-up parcel
    const fillLight = new THREE.DirectionalLight(0xcad6c8, 0.42);
    fillLight.position.set(5.4, 1.8, 4.2);
    scene.add(fillLight);

    // Crisp rim light separating dark pods & seeds from #1f241d stage
    const rimLight = new THREE.DirectionalLight(0xf6f3e8, 0.78);
    rimLight.position.set(-3.2, 2.5, -5.5);
    scene.add(rimLight);

    // Warm controlled ambient hemisphere bounce
    const hemiLight = new THREE.HemisphereLight(0xf2efe6, 0x26231a, 0.34);
    scene.add(hemiLight);

    // 1. Plump ~2.0:1 Olive-Moss Cardamom Assets + Espresso-Black Seeds
    const podAssets = createSharedPodAssets(maxAnisotropy);

    // 2. Hero Floating Splittable Cardamom Pod (adopts exact sculpted pod & material from Cardamom.glb)
    const heroPod = createSplittableHeroPod(podAssets);
    heroPod.group.scale.setScalar(0.001);
    scene.add(heroPod.group);

    // 3. Studio Cardamom.glb Parcel (137 pods + native 10.6s unwrap animation)
    const parcel = createKodamaParcel3D(
      podAssets,
      maxAnisotropy,
      (crownMesh) => {
        heroPod.adoptGLBPod(crownMesh);
      },
      (frac, done) => {
        glbFrac = frac;
        if (!done) {
          if (!readyFired) emitProgress();
          return;
        }
        if (readyFired) return;
        readyFired = true;
        onLoadProgressRef.current?.(94);
        try {
          renderer.compile(scene, camera);
        } catch {
          // Proceed even if pre-compile throws in constrained WebGL drivers
        }
        readyRaf1 = requestAnimationFrame(() => {
          readyRaf2 = requestAnimationFrame(() => {
            onLoadProgressRef.current?.(100);
            onSceneReadyRef.current?.();
          });
        });
      }
    );
    scene.add(parcel.group);

    // Scratch math objects for zero-GC seamless quaternion handoff
    const crownWorldPos = new THREE.Vector3();
    const crownWorldQuat = new THREE.Quaternion();
    const targetHeroEuler = new THREE.Euler();
    const targetHeroQuat = new THREE.Quaternion();
    const blendedQuat = new THREE.Quaternion();

    // DOM-anchored section geometry cache (eliminates brittle global scroll percentages!)
    interface SectionBox {
      top: number;
      h: number;
    }
    const sections: Record<string, SectionBox> = {
      hero: { top: 0, h: 900 },
      unbox: { top: 900, h: 1575 },
      husk: { top: 2475, h: 1125 },
      statement: { top: 3600, h: 1080 },
      split: { top: 4680, h: 1215 },
      'split-stone': { top: 5895, h: 855 },
      curing: { top: 6750, h: 900 },
    };
    const measureSections = () => {
      Object.keys(sections).forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          sections[id] = { top: el.offsetTop, h: el.offsetHeight };
        }
      });
    };

    let targetScrollY = window.scrollY;
    let currentScrollY = window.scrollY;
    let pointerX = 0;
    let pointerY = 0;

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      measureSections();
    };

    measureSections();
    document.fonts?.ready?.then(measureSections);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      clock.getDelta();
      const t = clock.getElapsedTime();

      currentScrollY = THREE.MathUtils.lerp(currentScrollY, targetScrollY, 0.068);

      const vh = window.innerHeight;
      const sy = currentScrollY;
      const isMobile = window.innerWidth < 768;
      const scaleFactor = isMobile ? 0.64 : 1.0;

      const sHero = sections.hero;
      const sUnbox = sections.unbox;
      const sHusk = sections.husk;
      const sStmt = sections.statement;
      const sSplit = sections.split;
      const sStone = sections['split-stone'];
      const sCuring = sections.curing;

      // === Native 10.6s Studio GLB Unwrap Timeline (DOM-Anchored) ===
      const unwrapProgress = smoothstep(sHero.top + vh * 0.04, sUnbox.top + sUnbox.h * 0.56, sy);
      const unwrapTime = unwrapProgress * 10.6;
      const turnProg = smoothstep(3.9, 5.6, unwrapTime);
      const unfoldProg = smoothstep(5.1, 9.6, unwrapTime);

      // Slow, weightless botanical drift (~170vh scroll runway) & serene late parcel exit
      const burstOut = smoothstep(sUnbox.top + sUnbox.h * 0.56, sHusk.top + sHusk.h * 0.52, sy);
      const burstDisperse = smoothstep(sHusk.top + sHusk.h * 0.08, sHusk.top + sHusk.h * 0.68, sy);
      const parcelExit = smoothstep(sHusk.top + sHusk.h * 0.12, sHusk.top + sHusk.h * 0.68, sy);

      // Even larger hero parcel framing beneath KODAMA & above bottom edge
      const heroOffsetY = THREE.MathUtils.lerp(-0.22, -0.04, smoothstep(0.0, 0.22, unwrapProgress));
      const openOffsetY = THREE.MathUtils.lerp(heroOffsetY, -0.08, unfoldProg);

      parcel.group.visible = parcelExit < 0.99;
      const baseParcelScale = THREE.MathUtils.lerp(1.08, 0.86, unfoldProg);
      const mobileMul = isMobile ? THREE.MathUtils.lerp(0.47, 0.4, unfoldProg) : 1.0;
      parcel.group.scale.setScalar((baseParcelScale - parcelExit * 0.26) * mobileMul);
      parcel.group.position.set(
        THREE.MathUtils.lerp(0, isMobile ? 0 : 0.08, unfoldProg) +
          parcelExit * (isMobile ? 0 : 1.4),
        openOffsetY + Math.sin(t * 0.85) * 0.02 - parcelExit * 3.2,
        -parcelExit * 2.0
      );
      // Tilt smoothly from 3/4 front sealed (~5 deg) -> overhead studio showcase (~60 deg) as packet turns flat
      const pitchX = THREE.MathUtils.lerp(0.08, 1.04, turnProg);
      const yawY = THREE.MathUtils.lerp(-0.22, 0.06, turnProg);
      parcel.group.rotation.set(
        pitchX + pointerY * 0.055,
        yawY + pointerX * 0.11 + Math.sin(t * 0.4) * 0.02,
        0.012 * (1 - turnProg) + Math.cos(t * 0.35) * 0.006
      );

      parcel.updateAnimation(unwrapProgress, burstOut, burstDisperse, t);

      const crownWorldScale = parcel.getHeroCrownTransform(crownWorldPos, crownWorldQuat);

      // === PHASE 3: Seamless 1:1 Mid-Flight Hero Pod Emergence & Split ===
      const heroRise = smoothstep(HERO_POD_HANDOFF_BURST, 1.0, burstOut);
      const heroSplit = smoothstep(sStmt.top + sStmt.h * 0.35, sSplit.top + sSplit.h * 0.32, sy);
      const splitShift = smoothstep(sSplit.top + sSplit.h * 0.52, sStone.top - vh * 0.05, sy);
      // STRICT DOM-anchored exit finishing BEFORE #curing top border touches pod bottom edge!
      const heroExit = smoothstep(sCuring.top - vh * 1.05, sCuring.top - vh * 0.5, sy);

      // Camera pulls back smoothly (7.6 -> 10.2) as giant wrapper flaps unfold flat around the 137 pods
      const zoomIn = smoothstep(sHusk.top + sHusk.h * 0.12, sStmt.top + sStmt.h * 0.3, sy);
      const zoomOut = heroExit;
      const macroZoom = Math.max(0, zoomIn - zoomOut);
      const unfoldPullBack = unfoldProg * (1 - macroZoom) * 2.6;

      const targetZ = THREE.MathUtils.lerp(7.6 + unfoldPullBack, 4.75, macroZoom);
      const targetFov = THREE.MathUtils.lerp(34, 27, macroZoom);
      const camX = pointerX * 0.06;
      const camY = THREE.MathUtils.lerp(0.06, 0.04, macroZoom) + pointerY * 0.04;

      camera.position.set(camX, camY, targetZ);
      if (Math.abs(targetFov - camera.fov) > 0.005) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(0, 0, 0);

      heroPod.group.visible = burstOut >= HERO_POD_HANDOFF_BURST && heroExit < 0.99;
      heroPod.setSplitState(heroSplit > 0.004);

      // Scale down cleanly inside #split-stone left dark pane (0.64) so both tips keep generous breathing room
      const targetHeroScale = THREE.MathUtils.lerp(0.84, 0.64, splitShift) * scaleFactor;
      const heroScale =
        THREE.MathUtils.lerp(crownWorldScale, targetHeroScale, heroRise) *
        (1 - heroExit * 0.85);
      heroPod.group.scale.setScalar(Math.max(0.001, heroScale));

      const destX = isMobile ? 0 : THREE.MathUtils.lerp(0, -0.92, splitShift);
      const destY = 0.04 + Math.sin(t * 0.95) * 0.025 + heroExit * 2.4;
      const destZ = (1 - heroExit) * 0.08;

      heroPod.group.position.set(
        THREE.MathUtils.lerp(crownWorldPos.x, destX, heroRise),
        THREE.MathUtils.lerp(crownWorldPos.y, destY, heroRise),
        THREE.MathUtils.lerp(crownWorldPos.z, destZ, heroRise)
      );

      // Graceful ~0.65 rad Y-axis sculptural showcase turn during heroRise -> eases flat as heroSplit opens
      const showcaseTurn =
        Math.sin(heroRise * Math.PI * 0.5) * (1 - heroSplit) * 0.65;
      targetHeroEuler.set(
        0.08 + pointerY * 0.07,
        0.02 + showcaseTurn + Math.sin(t * 0.4) * 0.04 + pointerX * 0.09,
        THREE.MathUtils.lerp(-0.18, -0.05, heroSplit)
      );
      targetHeroQuat.setFromEuler(targetHeroEuler);
      blendedQuat.copy(crownWorldQuat).slerp(targetHeroQuat, smoothstep(0.0, 0.85, heroRise));
      heroPod.group.quaternion.copy(blendedQuat);

      // Book-open split keeping both parchment chambers & protruding septa inside left window
      const spreadX = heroSplit * 0.42;
      heroPod.leftHalf.position.set(-spreadX, heroSplit * 0.012, -heroSplit * 0.03);
      heroPod.leftHalf.rotation.set(0, -heroSplit * 0.54, heroSplit * 0.07);

      heroPod.rightHalf.position.set(spreadX, -heroSplit * 0.012, -heroSplit * 0.03);
      heroPod.rightHalf.rotation.set(0, heroSplit * 0.54, -heroSplit * 0.07);

      // 14 oily dark espresso seeds separate cleanly from tight organic 3-row clusters
      const seedFloat = smoothstep(sSplit.top - vh * 0.15, sSplit.top + sSplit.h * 0.42, sy);
      for (const item of heroPod.seeds) {
        item.mesh.position.set(
          item.basePos.x + item.burstOffset.x * seedFloat * 0.78,
          item.basePos.y +
            item.burstOffset.y * seedFloat * 0.76 +
            Math.sin(t * 1.4 + item.spin.x * 4) * 0.018 * seedFloat,
          item.basePos.z + item.burstOffset.z * seedFloat * 0.82
        );
        item.mesh.rotation.x += 0.007 * seedFloat * item.spin.x;
        item.mesh.rotation.y += 0.007 * seedFloat * item.spin.y;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(readyRaf1);
      cancelAnimationFrame(readyRaf2);
      cancelHDRI();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      parcel.dispose();
      heroPod.dispose();
      podAssets.dispose();
      if (currentEnvTarget) {
        currentEnvTarget.texture.dispose();
        currentEnvTarget.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2,
        pointerEvents: 'none',
      }}
    />
  );
};
