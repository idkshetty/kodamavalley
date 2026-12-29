import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SharedPodAssets } from './createCardamomPod3D';
import { assetUrl } from '../utils/assetUrl';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Strips punctuation & spaces so node lookups succeed even if GLTFLoader sanitizes '|' or spaces.
 */
function normName(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function findDescendantByKey(root: THREE.Object3D, key: string): THREE.Object3D | null {
  const target = normName(key);
  let found: THREE.Object3D | null = null;
  root.traverse((obj) => {
    if (!found && normName(obj.name).includes(target)) {
      found = obj;
    }
  });
  return found;
}

interface PodArticulation {
  node: THREE.Object3D;
  restQuat: THREE.Quaternion;
  restScale: THREE.Vector3;
  burstDir: THREE.Vector3;
  spinAxis: THREE.Vector3;
  spinSpeed: number;
  delay: number;
  phase: number;
  isHeroCrown: boolean;
}

export interface KodamaParcel3D {
  group: THREE.Group;
  juteGroup: THREE.Group;
  sealMesh: THREE.Group;
  sealBasePos: THREE.Vector3;
  sealMat: THREE.MeshPhysicalMaterial;
  juteMat: THREE.MeshPhysicalMaterial;
  getHeroCrownTransform: (posOut: THREE.Vector3, quatOut: THREE.Quaternion) => number;
  updateAnimation: (
    unwrapProgress: number,
    burstProgress: number,
    burstDisperse: number,
    time?: number
  ) => void;
  dispose: () => void;
}

const TARGET_PARCEL_WIDTH = 4.5;
const FALLBACK_CLIP_DURATION = 10.6;
export const HERO_POD_HANDOFF_BURST = 0.42;

export function createKodamaParcel3D(
  _podAssets: SharedPodAssets,
  maxAnisotropy = 8,
  onHeroPodReady?: (mesh: THREE.Mesh) => void,
  onLoadProgress?: (fraction: number, done: boolean) => void
): KodamaParcel3D {
  const group = new THREE.Group();
  const modelHolder = new THREE.Group();
  group.add(modelHolder);

  // Compatibility stub refs for interface stability
  const dummyMat = new THREE.MeshPhysicalMaterial({ visible: false });
  const juteStub = new THREE.Group();
  const sealStub = new THREE.Group();
  const sealBasePos = new THREE.Vector3(-0.16, 0.03, 0.52);

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>([dummyMat]);
  const textures = new Set<THREE.Texture>();

  // Native GLTF AnimationMixer state (exact 10.6s Blender unwrap clip)
  let mixer: THREE.AnimationMixer | null = null;
  let action: THREE.AnimationAction | null = null;
  let clipDuration = FALLBACK_CLIP_DURATION;

  let targetScale = 1;
  let refCenterX = 0;
  let refCenterZ = 0;
  let sealedCenterY = 0.055;
  const openCenterY = 0.014;

  let pods: PodArticulation[] = [];
  let heroCrownNode: THREE.Object3D | null = null;
  let crownGlbLength = 0.01897;
  let disposed = false;

  // Deterministic pseudo-random for organic burst spin/stagger
  let seed = 4817;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const loader = new GLTFLoader();
  loader.load(
    assetUrl('models/Cardamom.glb'),
    (gltf) => {
      if (disposed) {
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m.dispose());
          }
        });
        return;
      }

      const root = gltf.scene;

      // Preserve 100% of Cardamom.glb's own PBR materials, textures, normal maps & bast fibers
      // Apply exact Cardamom-Viewer.html refinements for crisp artwork & soft mulberry paper grain
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.frustumCulled = false;
          geometries.add(obj.geometry);
          const isArtwork = normName(obj.name).includes('artwork');
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            materials.add(m);
            if (m instanceof THREE.MeshStandardMaterial) {
              if (m.name.toLowerCase().includes('ivory')) {
                m.normalScale.set(0.35, 0.35);
              }
              if (m.map) {
                m.map.anisotropy = maxAnisotropy;
                if (isArtwork) {
                  m.map.minFilter = THREE.LinearFilter;
                  m.map.magFilter = THREE.LinearFilter;
                  m.map.needsUpdate = true;
                }
                textures.add(m.map);
              }
              if (m.normalMap) {
                m.normalMap.anisotropy = maxAnisotropy;
                textures.add(m.normalMap);
              }
              if (m.roughnessMap) {
                m.roughnessMap.anisotropy = maxAnisotropy;
                textures.add(m.roughnessMap);
              }
            }
          }
        }
      });

      // Normalize 145 mm parcel width -> 4.50 scene units on modelHolder
      // Leave root.position / root.scale untouched so AnimationMixer drives root cleanly!
      const wrapperNode = findDescendantByKey(root, 'Folded wrapper');
      root.updateMatrixWorld(true);
      const refBox = new THREE.Box3().setFromObject(wrapperNode ?? root);
      const refSize = new THREE.Vector3();
      const refCenter = new THREE.Vector3();
      refBox.getSize(refSize);
      refBox.getCenter(refCenter);

      targetScale = TARGET_PARCEL_WIDTH / Math.max(refSize.x, 1e-4);
      refCenterX = refCenter.x;
      sealedCenterY = refCenter.y;
      refCenterZ = refCenter.z;

      modelHolder.scale.setScalar(targetScale);
      modelHolder.position.set(
        -refCenterX * targetScale,
        -sealedCenterY * targetScale,
        -refCenterZ * targetScale
      );
      modelHolder.add(root);

      // Initialize native 10.6s embedded Blender unwrap animation (161 channels)
      mixer = new THREE.AnimationMixer(root);
      if (gltf.animations.length > 0) {
        const clip = gltf.animations[0];
        clipDuration = clip.duration || FALLBACK_CLIP_DURATION;
        action = mixer.clipAction(clip);
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
        action.play();
        mixer.setTime(0);
      }

      // Index all 137 individual green cardamom pods (exact GLTF hierarchy kept intact)
      const cardamomGroup = findDescendantByKey(root, '04  |  Green cardamom');
      let podChildren: THREE.Object3D[] = [];
      if (cardamomGroup && cardamomGroup.children.length > 0) {
        podChildren = cardamomGroup.children;
      } else {
        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh && normName(obj.name).startsWith('cardamom')) {
            podChildren.push(obj);
          }
        });
      }

      if (podChildren.length > 0) {
        let bestScore = Infinity;
        let crownIdx = 0;

        for (let i = 0; i < podChildren.length; i++) {
          const p = podChildren[i];
          // After +90 deg X-turn, smaller local Z sits higher up on top of the open pile
          const score =
            p.position.x * p.position.x +
            p.position.y * p.position.y +
            p.position.z * 0.8;
          if (score < bestScore) {
            bestScore = score;
            crownIdx = i;
          }
        }

        pods = podChildren.map((p, idx) => {
          const isCrown = idx === crownIdx;
          if (isCrown) heroCrownNode = p;

          const ang = Math.atan2(p.position.y, p.position.x) + (rand() - 0.5) * 0.45;
          const spreadM = 0.024 + rand() * 0.044;
          // Local -Z points UP toward +Y / camera after the +90 deg X-turn
          const burstDir = isCrown
            ? new THREE.Vector3(-p.position.x * 0.35, -p.position.y * 0.35, -0.048)
            : new THREE.Vector3(
                Math.cos(ang) * spreadM,
                Math.sin(ang) * spreadM * 0.85 + (rand() - 0.5) * 0.012,
                -(0.012 + rand() * 0.036)
              );
          const spinAxis = new THREE.Vector3(
            rand() - 0.5,
            rand() - 0.5,
            rand() - 0.5
          ).normalize();

          return {
            node: p,
            restQuat: p.quaternion.clone(),
            restScale: p.scale.clone(),
            burstDir,
            spinAxis,
            spinSpeed: isCrown ? 0.72 : 0.48 + rand() * 0.55,
            delay: isCrown ? 0 : (idx % 14) * 0.024,
            phase: rand() * Math.PI * 2,
            isHeroCrown: isCrown,
          };
        });

        if (heroCrownNode) {
          const crownObj = heroCrownNode as THREE.Object3D;
          const crownMesh =
            crownObj instanceof THREE.Mesh
              ? crownObj
              : (crownObj.getObjectByProperty('type', 'Mesh') as THREE.Mesh | undefined);
          if (crownMesh) {
            crownMesh.geometry.computeBoundingBox();
            const bb = crownMesh.geometry.boundingBox;
            if (bb) {
              crownGlbLength = Math.max(0.005, bb.max.z - bb.min.z);
            }
            onHeroPodReady?.(crownMesh);
          }
        }
      }
      onLoadProgress?.(1, true);
    },
    (xhr) => {
      const total = xhr.total > 0 ? xhr.total : 15982052;
      onLoadProgress?.(Math.min(1, xhr.loaded / total), false);
    },
    () => {
      // Never stall the loader if GLB fails to load
      onLoadProgress?.(1, true);
    }
  );

  // Reusable scratch math objects (zero GC per frame)
  const spinQuat = new THREE.Quaternion();
  const zToYQuat = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    Math.PI * 0.5
  );
  const worldScaleScratch = new THREE.Vector3();

  const getHeroCrownTransform = (
    posOut: THREE.Vector3,
    quatOut: THREE.Quaternion
  ): number => {
    group.updateMatrixWorld(true);
    if (heroCrownNode) {
      heroCrownNode.getWorldPosition(posOut);
      heroCrownNode.getWorldQuaternion(quatOut);
      // Cancel Rx(-90 deg) baked into normalized heroPod so handoff orientation error is 0.000 deg
      quatOut.multiply(zToYQuat);
      heroCrownNode.getWorldScale(worldScaleScratch);
      const avgWorldScale =
        (worldScaleScratch.x + worldScaleScratch.y + worldScaleScratch.z) / 3;
      return (avgWorldScale * crownGlbLength) / 2.04;
    }
    posOut.set(0, 0, 0.2);
    quatOut.identity();
    return 0.29 * group.scale.x;
  };

  const updateAnimation = (
    unwrapProgress: number,
    burstProgress: number,
    burstDisperse: number,
    time = 0
  ) => {
    const u = THREE.MathUtils.clamp(unwrapProgress, 0, 1);
    const burst = THREE.MathUtils.clamp(burstProgress, 0, 1);
    const disperse = THREE.MathUtils.clamp(burstDisperse, 0, 1);

    const unwrapTime = Math.min(u * clipDuration, clipDuration - 0.001);

    if (mixer && action) {
      action.paused = false;
      action.enabled = true;
      mixer.setTime(unwrapTime);
    }

    // Keep parcel dead-center as root rotates +90 deg X and drops from 0.055 -> 0.0231 (t=3.96..5.45s)
    const turnProg = smoothstep(3.96, 5.45, unwrapTime);
    modelHolder.position.set(
      -refCenterX * targetScale,
      -THREE.MathUtils.lerp(sealedCenterY, openCenterY, turnProg) * targetScale,
      -refCenterZ * targetScale
    );

    // Slow, weightless botanical drift layered deterministically AFTER mixer.setTime
    // so scrolling back always restores exact Blender keyframes with zero drift.
    for (const p of pods) {
      if (p.isHeroCrown) {
        const localDrift = smoothstep(0.0, 1.0, burst);
        p.node.position.x += p.burstDir.x * localDrift;
        p.node.position.y += p.burstDir.y * localDrift;
        p.node.position.z +=
          p.burstDir.z * localDrift - Math.sin(time * 1.15) * 0.0016 * localDrift;
        if (localDrift > 0.001) {
          spinQuat.setFromAxisAngle(p.spinAxis, localDrift * p.spinSpeed);
          p.node.quaternion.copy(p.restQuat).multiply(spinQuat);
        } else {
          p.node.quaternion.copy(p.restQuat);
        }
        p.node.scale.copy(p.restScale);
        // Stay visible and drifting upward inside the cloud until exact handoff frame;
        // keep updating transform silently afterward so getHeroCrownTransform has zero kink.
        p.node.visible = burst < HERO_POD_HANDOFF_BURST;
      } else if (burst <= 0.001) {
        p.node.quaternion.copy(p.restQuat);
        p.node.scale.copy(p.restScale);
        p.node.visible = true;
      } else {
        const localOut = smoothstep(p.delay, 1.0, burst);
        const mul = localOut * (1 + disperse * 0.55);
        p.node.position.x += p.burstDir.x * mul;
        p.node.position.y += p.burstDir.y * mul;
        p.node.position.z +=
          p.burstDir.z * mul - Math.sin(time * 1.1 + p.phase) * 0.0018 * localOut;

        if (localOut > 0.001) {
          spinQuat.setFromAxisAngle(p.spinAxis, localOut * p.spinSpeed);
          p.node.quaternion.copy(p.restQuat).multiply(spinQuat);
        } else {
          p.node.quaternion.copy(p.restQuat);
        }
        const fade = smoothstep(0.18, 1.0, disperse);
        const sc = Math.max(0.001, 1 - fade);
        p.node.scale.copy(p.restScale).multiplyScalar(sc);
        p.node.visible = sc > 0.01;
      }
    }
  };

  return {
    group,
    juteGroup: juteStub,
    sealMesh: sealStub,
    sealBasePos,
    sealMat: dummyMat,
    juteMat: dummyMat,
    getHeroCrownTransform,
    updateAnimation,
    dispose: () => {
      disposed = true;
      mixer?.stopAllAction();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
