import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createInnerChamberPBRTextures,
  loadPhotoPBRSet,
} from './textureGenerators';
import { assetUrl } from '../utils/assetUrl';

/**
 * Evaluates base radius of a plump ~2.0:1 ovoid-fusiform green cardamom pod
 * with short woody calyx beak (top) and rounded pedicel nub (bottom),
 * matching real Kodama Valley pods in kodama-cardamom-real.jpg.
 */
function sampleBaseRadius(v: number): number {
  if (v <= 0 || v >= 1) return 0;
  const bellySin = Math.sin(Math.pow(v, 0.94) * Math.PI);
  let profile = Math.pow(Math.max(0, bellySin), 0.68) * 0.50;

  // Short tubular dried woody calyx beak at top (v = 0.88..1.0): slight neck pinch + flared crown ring
  if (v > 0.88) {
    const t = (v - 0.88) / 0.12;
    const neckPinch = 0.062;
    const crownFlare = 0.078 * Math.exp(-Math.pow((v - 0.96) / 0.025, 2));
    const beakClose = v > 0.965 ? Math.max(0, 1 - Math.pow((v - 0.965) / 0.035, 1.8)) : 1.0;
    const targetBeak = (neckPinch + crownFlare) * beakClose;
    profile = THREE.MathUtils.lerp(profile, targetBeak, Math.min(1, t * 1.45));
  }

  // Short rounded woody pedicel nub at bottom (v = 0.0..0.07)
  if (v < 0.07) {
    const t = 1 - v / 0.07;
    const nub = 0.056 * Math.sin((v / 0.07) * Math.PI * 0.5);
    profile = THREE.MathUtils.lerp(profile, nub, t * 0.72);
  }

  return Math.max(0, profile);
}

/**
 * Evaluates a point on the plump 3-carpel cardamom capsule with closed poles (r = 0 at v=0,1).
 */
function samplePodPoint(v: number, theta: number, radialOffset = 0): THREE.Vector3 {
  const length = 2.04;
  const y = (v - 0.5) * length;

  // Strictly welded closed poles -> zero dark pinholes
  if (v <= 0.0001 || v >= 0.9999) {
    const bendX = Math.sin(v * Math.PI) * 0.038;
    return new THREE.Vector3(bendX, y, 0);
  }

  const baseR = sampleBaseRadius(v);
  // Distinct rounded-triangular 3-carpel cross-section with crisp seam valleys
  const triLobe = 1 + 0.135 * Math.cos(3 * theta) - 0.025 * Math.cos(6 * theta);
  const ribFade = Math.sin(v * Math.PI);
  // Pronounced natural longitudinal fibrous striations
  const fineRibs =
    1 +
    Math.cos(24 * theta) * 0.024 * ribFade +
    Math.cos(12 * theta) * 0.012 * ribFade;
  const r = Math.max(0, baseR * triLobe * fineRibs + radialOffset);

  const bendX = Math.sin(v * Math.PI) * 0.038;
  return new THREE.Vector3(Math.cos(theta) * r + bendX, y, Math.sin(theta) * r);
}

/**
 * Meaty shell wall thickness clamped strictly below 0.42 * profile(v)
 * so the inner shell NEVER punches through the outer shell near either pole!
 */
function sampleWallThickness(v: number): number {
  const baseR = sampleBaseRadius(v);
  return Math.min(0.078 * Math.sin(v * Math.PI), baseR * 0.42);
}

function buildPodShellGeometry(
  thetaStart: number,
  thetaLength: number,
  uSegs: number,
  vSegs: number,
  isInner: boolean,
  invertNormals: boolean
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const offset = isInner ? -sampleWallThickness(v) : 0;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = thetaStart + u * thetaLength;
      const pt = samplePodPoint(v, theta, offset);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(theta / (Math.PI * 2), 1 - v);
    }
  }

  const row = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      if (invertNormals) {
        indices.push(a, b, c, b, d, c);
      } else {
        indices.push(a, c, b, b, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildBeveledRimGeometry(
  thetaEdge: number,
  vSegs: number,
  flipWinding: boolean
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rimSteps = 5;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const thick = sampleWallThickness(v);
    for (let ir = 0; ir <= rimSteps; ir++) {
      const t = ir / rimSteps;
      const radialOff = -thick * t;
      const bulgeTheta = Math.sin(t * Math.PI) * 0.022 * (flipWinding ? -1 : 1);
      const pt = samplePodPoint(v, thetaEdge + bulgeTheta, radialOff);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(t, 1 - v);
    }
  }

  const row = rimSteps + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let ir = 0; ir < rimSteps; ir++) {
      const a = iv * row + ir;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      if (flipWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Protruding papery double-walled radial carpel septum fin extending from the
 * concave back wall forward toward the split plane, showcasing the 3-locule chambers.
 */
function buildClosedSeptumGeometry(sideSign: number): THREE.BufferGeometry {
  const vSegs = 32;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfThickBase = 0.015;

  for (let iv = 0; iv <= vSegs; iv++) {
    const t = iv / vSegs;
    const v = 0.06 + t * 0.88;
    const arch = Math.sin(t * Math.PI);
    const backWall = samplePodPoint(
      v,
      sideSign > 0 ? -0.15 : Math.PI + 0.15,
      -sampleWallThickness(v) - 0.005
    );
    const spineX = Math.sin(v * Math.PI) * 0.038 + sideSign * (0.045 + arch * 0.035);
    const finFrontZ = Math.max(0.02, 0.16 * arch);
    const ht = halfThickBase * arch;

    // 0: back wall seam +ht, 1: protruding fin tip +ht, 2: protruding fin tip -ht, 3: back wall seam -ht
    positions.push(backWall.x * 0.94, backWall.y, backWall.z + ht);
    uvs.push(0, t);
    positions.push(spineX, backWall.y, finFrontZ + ht * 0.35);
    uvs.push(1, t);
    positions.push(spineX, backWall.y, finFrontZ - ht * 0.35);
    uvs.push(1, t);
    positions.push(backWall.x * 0.94, backWall.y, backWall.z - ht);
    uvs.push(0, t);
  }

  for (let iv = 0; iv < vSegs; iv++) {
    const r0 = iv * 4;
    const r1 = r0 + 4;
    // Front wall
    indices.push(r0 + 0, r0 + 1, r1 + 0, r0 + 1, r1 + 1, r1 + 0);
    // Fin ridge cap
    indices.push(r0 + 1, r0 + 2, r1 + 1, r0 + 2, r1 + 2, r1 + 1);
    // Back wall
    indices.push(r0 + 2, r0 + 3, r1 + 2, r0 + 3, r1 + 3, r1 + 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates 3 distinct irregular angular flat-faceted cardamom seed nuggets.
 */
function buildSeedVariantGeometry(variantSeed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.082, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  let s = variantSeed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const planes: THREE.Vector3[] = [];
  for (let p = 0; p < 5; p++) {
    planes.push(
      new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize()
    );
  }

  const sx = 0.96 + rand() * 0.22;
  const sy = 0.8 + rand() * 0.2;
  const sz = 0.88 + rand() * 0.2;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    for (let p = 0; p < planes.length; p++) {
      const n = planes[p];
      const cut = 0.048 + (p % 2) * 0.008;
      const d = v.dot(n);
      if (d > cut) {
        v.addScaledVector(n, -(d - cut) * 0.68);
      }
    }
    const organicBump =
      Math.sin(v.x * 18 + v.y * 14 + variantSeed) * 0.002 +
      Math.cos(v.z * 16 - v.x * 12) * 0.0016;
    v.multiplyScalar(1 + organicBump / 0.082);
    v.set(v.x * sx, v.y * sy, v.z * sz);
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

export interface SharedPodAssets {
  outerMat: THREE.MeshPhysicalMaterial;
  podVariants: THREE.MeshPhysicalMaterial[];
  innerMat: THREE.MeshPhysicalMaterial;
  septumMat: THREE.MeshPhysicalMaterial;
  seedMat: THREE.MeshPhysicalMaterial;
  wholePodGeo: THREE.BufferGeometry;
  dispose: () => void;
}

export function createSharedPodAssets(maxAnisotropy = 8): SharedPodAssets {
  const huskPBR = loadPhotoPBRSet('husk', maxAnisotropy, true, false, true, true);
  const innerPBR = createInnerChamberPBRTextures(maxAnisotropy);
  const seedPBR = loadPhotoPBRSet('seed', maxAnisotropy, true, true, true, true);

  const makeVariant = (tintHex: string, sheenTint: string) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(tintHex),
      map: huskPBR.albedo,
      normalMap: huskPBR.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: huskPBR.roughnessMap,
      roughness: 1.0,
      aoMap: huskPBR.aoMap,
      aoMapIntensity: 0.92,
      metalness: 0.0,
      ior: 1.44,
      specularIntensity: 0.24,
      sheen: 0.1,
      sheenColor: new THREE.Color(sheenTint),
      sheenRoughness: 0.9,
      side: THREE.FrontSide,
    });

  // 4 calibrated Kodagu harvest tones matching kodama-cardamom-real.jpg
  const podVariants = [
    makeVariant('#FFFFFF', '#9AAE6E'), // Classic Kodagu olive-green
    makeVariant('#CBD6B6', '#849659'), // Deep canopy moss
    makeVariant('#E6ECC8', '#A8BA6C'), // Fresh sage
    makeVariant('#E2D18A', '#C9BA73'), // Sun-cured golden-olive (~1 in 6 pods)
  ];

  const outerMat = podVariants[0];

  const innerMat = new THREE.MeshPhysicalMaterial({
    map: innerPBR.albedo,
    normalMap: innerPBR.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: innerPBR.roughnessMap,
    roughness: 1.0,
    aoMap: innerPBR.aoMap,
    aoMapIntensity: 0.85,
    metalness: 0.0,
    ior: 1.38,
    specularIntensity: 0.2,
    sheen: 0.12,
    sheenColor: new THREE.Color('#E8DFC5'),
    sheenRoughness: 0.9,
    side: THREE.DoubleSide,
  });

  // Distinct papery warm-tan compartment fin separating the 3 locules
  const septumMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#CBBF9B'),
    map: innerPBR.albedo,
    normalMap: innerPBR.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: innerPBR.roughnessMap,
    roughness: 1.0,
    aoMap: innerPBR.aoMap,
    aoMapIntensity: 0.88,
    metalness: 0.0,
    ior: 1.38,
    specularIntensity: 0.18,
    sheen: 0.1,
    sheenColor: new THREE.Color('#DCD1B2'),
    sheenRoughness: 0.92,
    side: THREE.DoubleSide,
  });

  // Glossy dark roasted espresso-black oily cardamom seeds (Poly Haven brown_leather micro-pebble)
  const seedMat = new THREE.MeshPhysicalMaterial({
    map: seedPBR.albedo,
    normalMap: seedPBR.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: seedPBR.roughnessMap,
    roughness: 1.0,
    aoMap: seedPBR.aoMap,
    aoMapIntensity: 0.85,
    metalness: 0.0,
    ior: 1.52,
    specularIntensity: 0.85,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
    reflectivity: 0.6,
  });

  let wholePodGeo = buildPodShellGeometry(0, Math.PI * 2, 48, 32, false, false);
  const extraGeos: THREE.BufferGeometry[] = [];
  let disposed = false;

  // Load sculpted standalone cardamom pod GLB asset (silent fallback to identical procedural geometry)
  const podLoader = new GLTFLoader();
  podLoader.load(
    assetUrl('models/kodama-cardamom-pod.glb'),
    (gltf) => {
      if (disposed) {
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        });
        return;
      }
      let glbWhole: THREE.BufferGeometry | null = null;
      gltf.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.name === 'wholePod') {
            glbWhole = obj.geometry;
          } else {
            obj.geometry.dispose();
          }
        }
      });
      if (glbWhole) {
        extraGeos.push(wholePodGeo);
        wholePodGeo = glbWhole;
      }
    },
    undefined,
    () => {
      // Keep procedural geometry if GLB fails to load
    }
  );

  return {
    outerMat,
    podVariants,
    innerMat,
    septumMat,
    seedMat,
    get wholePodGeo() {
      return wholePodGeo;
    },
    dispose: () => {
      disposed = true;
      huskPBR.dispose();
      innerPBR.dispose();
      seedPBR.dispose();
      podVariants.forEach((m) => m.dispose());
      innerMat.dispose();
      septumMat.dispose();
      seedMat.dispose();
      wholePodGeo.dispose();
      extraGeos.forEach((g) => g.dispose());
    },
  };
}

export function createWholeCardamomPod(
  assets: SharedPodAssets,
  variantIndex = 0
): THREE.Mesh {
  const mat = assets.podVariants[variantIndex % assets.podVariants.length];
  const mesh = new THREE.Mesh(assets.wholePodGeo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export interface SeedItem {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  burstOffset: THREE.Vector3;
  spin: THREE.Vector3;
}

export interface SplittableHeroPod {
  group: THREE.Group;
  leftHalf: THREE.Group;
  rightHalf: THREE.Group;
  seedsGroup: THREE.Group;
  seeds: SeedItem[];
  adoptGLBPod: (sourceMesh: THREE.Mesh) => void;
  setSplitState: (isSplit: boolean) => void;
  dispose: () => void;
}

interface ClipVert {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  u: number;
  v: number;
  d: number;
}

function buildNormalizedGLBPodGeometry(
  sourceGeo: THREE.BufferGeometry
): THREE.BufferGeometry {
  const geo = sourceGeo.clone();
  geo.computeBoundingBox();
  const bb = geo.boundingBox ?? new THREE.Box3();
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  bb.getCenter(center);
  bb.getSize(size);

  const scale = 2.04 / Math.max(size.z, 1e-5);
  geo.translate(-center.x, -center.y, -center.z);
  // Align GLB pod length (+Z) onto heroPod length (+Y)
  geo.rotateX(-Math.PI * 0.5);
  geo.scale(scale, scale, scale);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function insetPodPoint(x: number, y: number, z: number): [number, number, number] {
  const r = Math.hypot(x, z);
  const vNorm = THREE.MathUtils.clamp((y + 1.02) / 2.04, 0, 1);
  const thick = Math.min(0.064 * Math.sin(vNorm * Math.PI), r * 0.36);
  if (r < 1e-4) return [0, y, 0];
  const factor = (r - thick) / r;
  return [Math.abs(x) < 1e-6 ? 0 : x * factor, y, z * factor];
}

function lerpClipVert(a: ClipVert, b: ClipVert): ClipVert {
  const denom = a.d - b.d;
  const t = Math.abs(denom) < 1e-8 ? 0.5 : THREE.MathUtils.clamp(a.d / denom, 0, 1);
  let nx = a.nx + (b.nx - a.nx) * t;
  let ny = a.ny + (b.ny - a.ny) * t;
  let nz = a.nz + (b.nz - a.nz) * t;
  const nLen = Math.hypot(nx, ny, nz);
  if (nLen > 1e-6) {
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;
  } else {
    nx = 0;
    ny = 1;
    nz = 0;
  }
  return {
    x: 0,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    nx,
    ny,
    nz,
    u: a.u + (b.u - a.u) * t,
    v: a.v + (b.v - a.v) * t,
    d: 0,
  };
}

function sliceGLBPodHalf(
  normGeo: THREE.BufferGeometry,
  side: -1 | 1
): {
  outerGeo: THREE.BufferGeometry;
  innerGeo: THREE.BufferGeometry;
  rimGeo: THREE.BufferGeometry;
} {
  const posAttr = normGeo.attributes.position;
  const normAttr = normGeo.attributes.normal;
  const uvAttr = normGeo.attributes.uv;
  const index = normGeo.index;
  const triCount = index ? Math.floor(index.count / 3) : Math.floor(posAttr.count / 3);

  const outerPos: number[] = [];
  const outerNorm: number[] = [];
  const outerUV: number[] = [];
  const cutSegments: Array<[ClipVert, ClipVert]> = [];

  const readVert = (idx: number): ClipVert => {
    const x = posAttr.getX(idx);
    return {
      x,
      y: posAttr.getY(idx),
      z: posAttr.getZ(idx),
      nx: normAttr ? normAttr.getX(idx) : 0,
      ny: normAttr ? normAttr.getY(idx) : 1,
      nz: normAttr ? normAttr.getZ(idx) : 0,
      u: uvAttr ? uvAttr.getX(idx) : 0,
      v: uvAttr ? uvAttr.getY(idx) : 0,
      d: x * side,
    };
  };

  const pushTri = (a: ClipVert, b: ClipVert, c: ClipVert) => {
    outerPos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    outerNorm.push(a.nx, a.ny, a.nz, b.nx, b.ny, b.nz, c.nx, c.ny, c.nz);
    outerUV.push(a.u, a.v, b.u, b.v, c.u, c.v);
  };

  for (let ti = 0; ti < triCount; ti++) {
    const i0 = index ? index.getX(ti * 3) : ti * 3;
    const i1 = index ? index.getX(ti * 3 + 1) : ti * 3 + 1;
    const i2 = index ? index.getX(ti * 3 + 2) : ti * 3 + 2;
    const tri: [ClipVert, ClipVert, ClipVert] = [
      readVert(i0),
      readVert(i1),
      readVert(i2),
    ];
    const insideFlags = [tri[0].d >= 0, tri[1].d >= 0, tri[2].d >= 0];
    const insideCount =
      (insideFlags[0] ? 1 : 0) + (insideFlags[1] ? 1 : 0) + (insideFlags[2] ? 1 : 0);

    if (insideCount === 3) {
      pushTri(tri[0], tri[1], tri[2]);
    } else if (insideCount === 1) {
      const k = insideFlags[0] ? 0 : insideFlags[1] ? 1 : 2;
      const vIn = tri[k];
      const vOut1 = tri[(k + 1) % 3];
      const vOut2 = tri[(k + 2) % 3];
      const a = lerpClipVert(vIn, vOut1);
      const b = lerpClipVert(vIn, vOut2);
      pushTri(vIn, a, b);
      cutSegments.push([a, b]);
    } else if (insideCount === 2) {
      const k = !insideFlags[0] ? 0 : !insideFlags[1] ? 1 : 2;
      const vOut = tri[k];
      const vIn1 = tri[(k + 1) % 3];
      const vIn2 = tri[(k + 2) % 3];
      const a = lerpClipVert(vIn1, vOut);
      const b = lerpClipVert(vIn2, vOut);
      pushTri(vIn1, vIn2, b);
      pushTri(vIn1, b, a);
      cutSegments.push([b, a]);
    }
  }

  const outerGeo = new THREE.BufferGeometry();
  outerGeo.setAttribute('position', new THREE.Float32BufferAttribute(outerPos, 3));
  outerGeo.setAttribute('normal', new THREE.Float32BufferAttribute(outerNorm, 3));
  outerGeo.setAttribute('uv', new THREE.Float32BufferAttribute(outerUV, 2));

  // Inner concave cream chamber: radially inset duplicate with reversed winding
  const innerPos: number[] = [];
  const innerUV: number[] = [];
  for (let i = 0; i < outerPos.length; i += 9) {
    const p0 = insetPodPoint(outerPos[i], outerPos[i + 1], outerPos[i + 2]);
    const p1 = insetPodPoint(outerPos[i + 3], outerPos[i + 4], outerPos[i + 5]);
    const p2 = insetPodPoint(outerPos[i + 6], outerPos[i + 7], outerPos[i + 8]);
    innerPos.push(p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p1[0], p1[1], p1[2]);

    const uBase = (i / 9) * 6;
    innerUV.push(
      outerUV[uBase],
      outerUV[uBase + 1],
      outerUV[uBase + 4],
      outerUV[uBase + 5],
      outerUV[uBase + 2],
      outerUV[uBase + 3]
    );
  }
  const innerGeo = new THREE.BufferGeometry();
  innerGeo.setAttribute('position', new THREE.Float32BufferAttribute(innerPos, 3));
  innerGeo.setAttribute('uv', new THREE.Float32BufferAttribute(innerUV, 2));
  innerGeo.computeVertexNormals();

  // Solid cut rim wall bridging outer cut edge to inset inner edge along x = 0
  const rimPos: number[] = [];
  const rimUV: number[] = [];
  for (const [pA, pB] of cutSegments) {
    const pAIn = insetPodPoint(pA.x, pA.y, pA.z);
    const pBIn = insetPodPoint(pB.x, pB.y, pB.z);
    const vA = THREE.MathUtils.clamp((pA.y + 1.02) / 2.04, 0, 1);
    const vB = THREE.MathUtils.clamp((pB.y + 1.02) / 2.04, 0, 1);

    rimPos.push(
      pA.x,
      pA.y,
      pA.z,
      pB.x,
      pB.y,
      pB.z,
      pBIn[0],
      pBIn[1],
      pBIn[2],
      pA.x,
      pA.y,
      pA.z,
      pBIn[0],
      pBIn[1],
      pBIn[2],
      pAIn[0],
      pAIn[1],
      pAIn[2]
    );
    rimUV.push(0, vA, 0, vB, 1, vB, 0, vA, 1, vB, 1, vA);
  }
  const rimGeo = new THREE.BufferGeometry();
  rimGeo.setAttribute('position', new THREE.Float32BufferAttribute(rimPos, 3));
  rimGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rimUV, 2));
  rimGeo.computeVertexNormals();

  return { outerGeo, innerGeo, rimGeo };
}

export function createSplittableHeroPod(assets: SharedPodAssets): SplittableHeroPod {
  const group = new THREE.Group();
  const wholeGroup = new THREE.Group();
  wholeGroup.visible = false;
  const disposables: THREE.BufferGeometry[] = [];
  const dynamicGeos: THREE.BufferGeometry[] = [];
  const dynamicMats: THREE.Material[] = [];

  const leftHalf = new THREE.Group();
  const leftOuterGeo = buildPodShellGeometry(Math.PI * 0.5, Math.PI, 40, 64, false, false);
  const leftInnerGeo = buildPodShellGeometry(Math.PI * 0.5, Math.PI, 36, 52, true, true);
  const leftRimA = buildBeveledRimGeometry(Math.PI * 0.5, 52, false);
  const leftRimB = buildBeveledRimGeometry(Math.PI * 1.5, 52, true);
  const leftSeptumGeo = buildClosedSeptumGeometry(-1);
  disposables.push(leftOuterGeo, leftInnerGeo, leftRimA, leftRimB, leftSeptumGeo);

  const lOuter = new THREE.Mesh(leftOuterGeo, assets.outerMat);
  const lInner = new THREE.Mesh(leftInnerGeo, assets.innerMat);
  const lRimA = new THREE.Mesh(leftRimA, assets.innerMat);
  const lRimB = new THREE.Mesh(leftRimB, assets.innerMat);
  const lSeptum = new THREE.Mesh(leftSeptumGeo, assets.septumMat);
  [lOuter, lInner, lRimA, lRimB, lSeptum].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
  });
  leftHalf.add(lOuter, lInner, lRimA, lRimB, lSeptum);

  const rightHalf = new THREE.Group();
  const rightOuterGeo = buildPodShellGeometry(-Math.PI * 0.5, Math.PI, 40, 64, false, false);
  const rightInnerGeo = buildPodShellGeometry(-Math.PI * 0.5, Math.PI, 36, 52, true, true);
  const rightRimA = buildBeveledRimGeometry(-Math.PI * 0.5, 52, false);
  const rightRimB = buildBeveledRimGeometry(Math.PI * 0.5, 52, true);
  const rightSeptumGeo = buildClosedSeptumGeometry(1);
  disposables.push(rightOuterGeo, rightInnerGeo, rightRimA, rightRimB, rightSeptumGeo);

  const rOuter = new THREE.Mesh(rightOuterGeo, assets.outerMat);
  const rInner = new THREE.Mesh(rightInnerGeo, assets.innerMat);
  const rRimA = new THREE.Mesh(rightRimA, assets.innerMat);
  const rRimB = new THREE.Mesh(rightRimB, assets.innerMat);
  const rSeptum = new THREE.Mesh(rightSeptumGeo, assets.septumMat);
  [rOuter, rInner, rRimA, rRimB, rSeptum].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
  });
  rightHalf.add(rOuter, rInner, rRimA, rRimB, rSeptum);

  const seedGeos = [
    buildSeedVariantGeometry(173),
    buildSeedVariantGeometry(419),
    buildSeedVariantGeometry(887),
  ];
  disposables.push(...seedGeos);

  let s = 9183;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // 8 seeds analytically seated inside concave left & right locule cavities (ZERO wall clipping!)
  const seatedSpec: Array<{ half: THREE.Group; v: number; theta: number; scale: number }> = [
    { half: leftHalf, v: 0.27, theta: Math.PI * 1.18, scale: 0.88 },
    { half: leftHalf, v: 0.42, theta: Math.PI * 1.04, scale: 0.94 },
    { half: leftHalf, v: 0.58, theta: Math.PI * 1.16, scale: 0.92 },
    { half: leftHalf, v: 0.72, theta: Math.PI * 1.06, scale: 0.86 },
    { half: rightHalf, v: 0.28, theta: -Math.PI * 0.18, scale: 0.88 },
    { half: rightHalf, v: 0.43, theta: -Math.PI * 0.04, scale: 0.94 },
    { half: rightHalf, v: 0.59, theta: -Math.PI * 0.16, scale: 0.92 },
    { half: rightHalf, v: 0.73, theta: -Math.PI * 0.06, scale: 0.86 },
  ];
  const seatedMeshes: THREE.Mesh[] = [];
  seatedSpec.forEach((entry, idx) => {
    const pt = samplePodPoint(entry.v, entry.theta, -sampleWallThickness(entry.v) - 0.088);
    const m = new THREE.Mesh(seedGeos[idx % seedGeos.length], assets.seedMat);
    m.position.copy(pt);
    m.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    m.scale.set(entry.scale, entry.scale * (0.94 + rand() * 0.12), entry.scale * (0.92 + rand() * 0.12));
    m.castShadow = true;
    m.receiveShadow = true;
    entry.half.add(m);
    seatedMeshes.push(m);
  });

  // 14 center seeds packed in tight organic 3-row clusters (no mechanical 2-column ladder!)
  const seedsGroup = new THREE.Group();
  const seeds: SeedItem[] = [];
  const clusterRows = [
    { y: -0.44, n: 3, spread: 0.085, zBase: 0.05 },
    { y: -0.22, n: 3, spread: 0.11, zBase: 0.08 },
    { y: 0.01, n: 3, spread: 0.12, zBase: 0.09 },
    { y: 0.23, n: 3, spread: 0.105, zBase: 0.075 },
    { y: 0.44, n: 2, spread: 0.075, zBase: 0.045 },
  ];

  let seedIdx = 0;
  for (let r = 0; r < clusterRows.length; r++) {
    const rowSpec = clusterRows[r];
    for (let c = 0; c < rowSpec.n; c++) {
      const normC = rowSpec.n === 1 ? 0 : (c / (rowSpec.n - 1)) * 2 - 1;
      const stagger = (r % 2 === 0 ? 1 : -1) * 0.028;
      const baseX = normC * rowSpec.spread + stagger + (rand() - 0.5) * 0.022;
      const baseY = rowSpec.y + (rand() - 0.5) * 0.045;
      const baseZ = rowSpec.zBase + (rand() - 0.5) * 0.055;

      const mesh = new THREE.Mesh(seedGeos[(seedIdx + 1) % seedGeos.length], assets.seedMat);
      mesh.scale.set(0.84 + rand() * 0.24, 0.85 + rand() * 0.24, 0.82 + rand() * 0.22);
      mesh.position.set(baseX, baseY, baseZ);
      mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      seedsGroup.add(mesh);

      const angle = (seedIdx / 14) * Math.PI * 2 + (rand() - 0.5) * 0.4;
      const radialArc = 0.22 + rand() * 0.28;
      seeds.push({
        mesh,
        basePos: new THREE.Vector3(baseX, baseY, baseZ),
        burstOffset: new THREE.Vector3(
          Math.cos(angle) * radialArc * 0.72 + normC * 0.08,
          (baseY / 0.44) * 0.28 + (rand() - 0.5) * 0.14,
          Math.sin(angle) * radialArc * 0.28 + 0.30
        ),
        spin: new THREE.Vector3((rand() - 0.5) * 1.8, (rand() - 0.5) * 1.8, (rand() - 0.5) * 1.4),
      });
      seedIdx++;
    }
  }

  group.add(wholeGroup, leftHalf, rightHalf, seedsGroup);

  let hasGLBPod = false;
  let isSplitActive = false;

  const setSplitState = (isSplit: boolean) => {
    isSplitActive = isSplit;
    if (hasGLBPod) {
      wholeGroup.visible = !isSplit;
      leftHalf.visible = isSplit;
      rightHalf.visible = isSplit;
      seedsGroup.visible = isSplit;
    } else {
      wholeGroup.visible = false;
      leftHalf.visible = true;
      rightHalf.visible = true;
      seedsGroup.visible = true;
    }
  };

  const adoptGLBPod = (sourceMesh: THREE.Mesh) => {
    const sourceGeo = sourceMesh.geometry;
    const rawMat = Array.isArray(sourceMesh.material)
      ? sourceMesh.material[0]
      : sourceMesh.material;
    const clonedOuterMat =
      rawMat instanceof THREE.MeshStandardMaterial
        ? rawMat.clone()
        : assets.outerMat.clone();
    clonedOuterMat.side = THREE.FrontSide;
    dynamicMats.push(clonedOuterMat);

    // 1. Exact unbroken sculpted pod for seamless handoff & showcase
    const normWholeGeo = buildNormalizedGLBPodGeometry(sourceGeo);
    dynamicGeos.push(normWholeGeo);
    wholeGroup.clear();
    const wholeMesh = new THREE.Mesh(normWholeGeo, clonedOuterMat);
    wholeMesh.castShadow = true;
    wholeMesh.receiveShadow = true;
    wholeGroup.add(wholeMesh);

    // 2. Exact x=0 plane-clipped sculpted halves + concave cream chambers + solid cut rim walls
    const leftSliced = sliceGLBPodHalf(normWholeGeo, -1);
    const rightSliced = sliceGLBPodHalf(normWholeGeo, 1);
    dynamicGeos.push(
      leftSliced.outerGeo,
      leftSliced.innerGeo,
      leftSliced.rimGeo,
      rightSliced.outerGeo,
      rightSliced.innerGeo,
      rightSliced.rimGeo
    );

    leftHalf.remove(lOuter, lInner, lRimA, lRimB);
    const glbLeftOuter = new THREE.Mesh(leftSliced.outerGeo, clonedOuterMat);
    const glbLeftInner = new THREE.Mesh(leftSliced.innerGeo, assets.innerMat);
    const glbLeftRim = new THREE.Mesh(leftSliced.rimGeo, assets.innerMat);
    [glbLeftOuter, glbLeftInner, glbLeftRim].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });
    leftHalf.add(glbLeftOuter, glbLeftInner, glbLeftRim);

    rightHalf.remove(rOuter, rInner, rRimA, rRimB);
    const glbRightOuter = new THREE.Mesh(rightSliced.outerGeo, clonedOuterMat);
    const glbRightInner = new THREE.Mesh(rightSliced.innerGeo, assets.innerMat);
    const glbRightRim = new THREE.Mesh(rightSliced.rimGeo, assets.innerMat);
    [glbRightOuter, glbRightInner, glbRightRim].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });
    rightHalf.add(glbRightOuter, glbRightInner, glbRightRim);

    if (!hasGLBPod) {
      // Fit septa and all 22 seeds cleanly inside the authentic ~0.41-radius GLB shell
      lSeptum.scale.set(0.74, 0.9, 0.74);
      rSeptum.scale.set(0.74, 0.9, 0.74);
      for (const sm of seatedMeshes) {
        sm.position.x *= 0.76;
        sm.position.z *= 0.76;
        sm.scale.multiplyScalar(0.84);
      }
      for (const item of seeds) {
        item.basePos.x *= 0.74;
        item.basePos.z *= 0.74;
        item.mesh.position.x = item.basePos.x;
        item.mesh.position.z = item.basePos.z;
      }
    }

    hasGLBPod = true;
    setSplitState(isSplitActive);
  };

  return {
    group,
    leftHalf,
    rightHalf,
    seedsGroup,
    seeds,
    adoptGLBPod,
    setSplitState,
    dispose: () => {
      disposables.forEach((g) => g.dispose());
      dynamicGeos.forEach((g) => g.dispose());
      dynamicMats.forEach((m) => m.dispose());
    },
  };
}
