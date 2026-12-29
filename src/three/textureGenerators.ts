import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { assetUrl } from '../utils/assetUrl';

export interface PBRTextureSet {
  albedo: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap?: THREE.Texture;
  aoMap?: THREE.Texture;
  dispose: () => void;
}

function hash2(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function valueNoise2D(
  x: number,
  y: number,
  seed: number,
  periodX = 0,
  periodY = 0
): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);

  const wrap = (n: number, p: number) => (p > 0 ? ((n % p) + p) % p : n);
  const ix0 = wrap(x0, periodX);
  const ix1 = wrap(x0 + 1, periodX);
  const iy0 = wrap(y0, periodY);
  const iy1 = wrap(y0 + 1, periodY);

  const v00 = hash2(ix0, iy0, seed);
  const v10 = hash2(ix1, iy0, seed);
  const v01 = hash2(ix0, iy1, seed);
  const v11 = hash2(ix1, iy1, seed);

  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
}

function fbm2D(
  x: number,
  y: number,
  seed: number,
  octaves: number,
  basePeriodX = 0,
  basePeriodY = 0
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = 1;
  for (let o = 0; o < octaves; o++) {
    sum +=
      amp *
      valueNoise2D(
        x * freq,
        y * freq,
        seed + o * 97,
        basePeriodX > 0 ? basePeriodX * freq : 0,
        basePeriodY > 0 ? basePeriodY * freq : 0
      );
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function buildNormalMapFromHeight(
  height: Float32Array,
  w: number,
  h: number,
  strength: number,
  wrapX: boolean,
  wrapY: boolean,
  anisotropy = 8
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const data = img.data;

  const sample = (x: number, y: number): number => {
    const sx = wrapX ? ((x % w) + w) % w : clamp(x, 0, w - 1);
    const sy = wrapY ? ((y % h) + h) % h : clamp(y, 0, h - 1);
    return height[sy * w + sx];
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;

      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * w + x) * 4;
      data[idx] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = wrapX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = wrapY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  wrapX: boolean,
  wrapY: boolean,
  anisotropy = 8
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = wrapX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = wrapY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Loads photo-derived PBR texture sets generated from real Kodama Valley farm photos.
 */
export function loadPhotoPBRSet(
  baseName: 'paper-front' | 'paper' | 'husk' | 'jute' | 'seed',
  maxAnisotropy = 8,
  wrapX = true,
  wrapY = true,
  hasRoughness = true,
  hasAO = false
): PBRTextureSet {
  const loader = new THREE.TextureLoader();

  const configure = (tex: THREE.Texture, isColor: boolean) => {
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = wrapX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = wrapY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  const albedo = configure(
    loader.load(assetUrl(`images/textures/${baseName}-albedo.jpg`)),
    true
  );
  const normalMap = configure(
    loader.load(assetUrl(`images/textures/${baseName}-normal.png`)),
    false
  );
  const roughnessMap = hasRoughness
    ? configure(
        loader.load(assetUrl(`images/textures/${baseName}-roughness.png`)),
        false
      )
    : undefined;
  const aoMap = hasAO
    ? configure(loader.load(assetUrl(`images/textures/${baseName}-ao.png`)), false)
    : undefined;
  if (aoMap) {
    aoMap.channel = 0;
  }

  return {
    albedo,
    normalMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      albedo.dispose();
      normalMap.dispose();
      roughnessMap?.dispose();
      aoMap?.dispose();
    },
  };
}

/**
 * Macro fibrous ivory-cream inner pericarp membrane lining the split cardamom pod (1024x1024).
 */
export function createInnerChamberPBRTextures(maxAnisotropy = 8): PBRTextureSet {
  const size = 1024;
  const albedoC = document.createElement('canvas');
  albedoC.width = size;
  albedoC.height = size;
  const aCtx = albedoC.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const aData = aImg.data;

  const roughC = document.createElement('canvas');
  roughC.width = size;
  roughC.height = size;
  const rCtx = roughC.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const rData = rImg.data;

  const aoC = document.createElement('canvas');
  aoC.width = size;
  aoC.height = size;
  const aoCtx = aoC.getContext('2d')!;
  const aoImg = aoCtx.createImageData(size, size);
  const aoData = aoImg.data;

  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = (fbm2D(u * 8, v * 8, 331, 3, 8, 0) - 0.5) * 0.03;
      const fibers = Math.sin((u + warp) * Math.PI * 2 * 38) * 0.5 + 0.5;
      const noise = fbm2D(u * 12, v * 12, 613, 4, 12, 0);
      const softGrad = fbm2D(u * 4, v * 5, 743, 3, 4, 0);

      // Soft localized oval concave seed-bed dimples (NO periodic zebra bands!)
      let pocket = 0;
      const centers = [0.22, 0.38, 0.54, 0.70, 0.82];
      for (let c = 0; c < centers.length; c++) {
        const dv = (v - centers[c]) / 0.068;
        const du = ((u - 0.5 + (c % 2 === 0 ? 0.04 : -0.04)) / 0.22);
        pocket += Math.exp(-(dv * dv + du * du));
      }
      pocket = clamp(pocket, 0, 1);

      const ht = clamp(
        0.58 - pocket * 0.26 + (fibers - 0.5) * 0.1 + (noise - 0.5) * 0.12,
        0,
        1
      );
      height[y * size + x] = ht;

      // Smooth warm parchment-cream inner pericarp (#DDD3B8 -> #B5A37F in concave seed pockets)
      const warmTint = clamp(pocket * 0.68 + (softGrad - 0.45) * 0.25 + (noise - 0.5) * 0.12, 0, 0.92);
      const r = clamp(Math.round(lerp(221, 181, warmTint)), 156, 226);
      const g = clamp(Math.round(lerp(211, 163, warmTint)), 140, 218);
      const b = clamp(Math.round(lerp(184, 127, warmTint)), 108, 192);

      const idx = (y * size + x) * 4;
      aData[idx] = r;
      aData[idx + 1] = g;
      aData[idx + 2] = b;
      aData[idx + 3] = 255;

      const rv = Math.round(clamp(0.84 + (0.5 - fibers) * 0.08 + noise * 0.06, 0.78, 0.96) * 255);
      rData[idx] = rv;
      rData[idx + 1] = rv;
      rData[idx + 2] = rv;
      rData[idx + 3] = 255;

      // Deepened baked AO shading concave oval seed-bed pockets (down to 0.40) and fiber valleys
      const aoVal = Math.round(
        clamp(1.0 - pocket * 0.54 - (1.0 - fibers) * 0.10 - (0.5 - noise) * 0.06, 0.40, 1.0) * 255
      );
      aoData[idx] = aoVal;
      aoData[idx + 1] = aoVal;
      aoData[idx + 2] = aoVal;
      aoData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  const albedo = finalizeTexture(albedoC, true, true, false, maxAnisotropy);
  const roughnessMap = finalizeTexture(roughC, false, true, false, maxAnisotropy);
  const aoMap = finalizeTexture(aoC, false, true, false, maxAnisotropy);
  aoMap.channel = 0;
  const normalMap = buildNormalMapFromHeight(height, size, size, 4.2, true, false, maxAnisotropy);

  return {
    albedo,
    normalMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      albedo.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      aoMap.dispose();
    },
  };
}

/**
 * Velvety dark roasted-coffee / black-brown elaichi seed coat with subtle papery pale-tan
 * aril wisps in organic crevices. Isotropic pebble noise — zero horizontal layer lines.
 */
export function createSeedPBRTextures(maxAnisotropy = 8): PBRTextureSet {
  const size = 512;
  const albedoC = document.createElement('canvas');
  albedoC.width = size;
  albedoC.height = size;
  const aCtx = albedoC.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const aData = aImg.data;

  const roughC = document.createElement('canvas');
  roughC.width = size;
  roughC.height = size;
  const rCtx = roughC.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const rData = rImg.data;

  const aoC = document.createElement('canvas');
  aoC.width = size;
  aoC.height = size;
  const aoCtx = aoC.getContext('2d')!;
  const aoImg = aoCtx.createImageData(size, size);
  const aoData = aoImg.data;

  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      const n1 = fbm2D(u * 7, v * 7, 991, 4, 7, 7);
      const n2 = fbm2D(u * 18, v * 18, 1103, 3, 18, 18);
      const n3 = valueNoise2D(u * 40, v * 40, 1217, 40, 40);
      const ht = clamp(n1 * 0.56 + n2 * 0.3 + n3 * 0.14, 0, 1);
      height[y * size + x] = ht;

      // Readable warm roasted espresso-mahogany (#46291A -> #754A2E sRGB so ACES never crushes to coal!)
      let r = lerp(70, 117, ht);
      let g = lerp(41, 74, ht);
      let b = lerp(26, 46, ht);

      // Clearly visible pale-cream papery aril wisps clinging inside natural seed crevices
      if (n1 < 0.38 && n2 > 0.46) {
        const wisp = clamp((0.38 - n1) / 0.16, 0, 1) * 0.55;
        r = lerp(r, 206, wisp);
        g = lerp(g, 190, wisp);
        b = lerp(b, 152, wisp);
      }

      const idx = (y * size + x) * 4;
      aData[idx] = clamp(Math.round(r), 48, 220);
      aData[idx + 1] = clamp(Math.round(g), 30, 204);
      aData[idx + 2] = clamp(Math.round(b), 18, 172);
      aData[idx + 3] = 255;

      // Sculpted satin-matte organic roughness (0.38 - 0.64)
      const rv = Math.round(clamp(lerp(0.64, 0.38, ht), 0.36, 0.68) * 255);
      rData[idx] = rv;
      rData[idx + 1] = rv;
      rData[idx + 2] = rv;
      rData[idx + 3] = 255;

      // Deepened crevice AO between seed coat ridges and aril seams
      const aoVal = Math.round(clamp(lerp(0.58, 1.0, ht), 0.58, 1.0) * 255);
      aoData[idx] = aoVal;
      aoData[idx + 1] = aoVal;
      aoData[idx + 2] = aoVal;
      aoData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  const albedo = finalizeTexture(albedoC, true, true, true, maxAnisotropy);
  const roughnessMap = finalizeTexture(roughC, false, true, true, maxAnisotropy);
  const aoMap = finalizeTexture(aoC, false, true, true, maxAnisotropy);
  aoMap.channel = 0;
  const normalMap = buildNormalMapFromHeight(height, size, size, 1.25, true, true, maxAnisotropy);

  return {
    albedo,
    normalMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      albedo.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      aoMap.dispose();
    },
  };
}

/**
 * Generates a continuous 32-bit FloatType equirectangular HDRI studio dome (512x256)
 * with dynamic radiance range 0.04 -> 18.0: cosine north-window skylight (#FFF9EE),
 * Kodagu misty sage ambient wrap (#5D6B53), warm floor bounce (#463E32), and feathered
 * specular rim arcs. Processed through PMREMGenerator for crisp physical reflections.
 */
export function createStudioHDRIEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const width = 512;
  const height = 256;
  const data = new Float32Array(width * height * 4);

  const northDir = new THREE.Vector3(-0.42, 0.72, 0.55).normalize();
  const rimLeftDir = new THREE.Vector3(-0.76, 0.34, -0.55).normalize();
  const rimRightDir = new THREE.Vector3(0.74, 0.42, -0.52).normalize();
  const fillDir = new THREE.Vector3(0.78, 0.14, 0.61).normalize();
  const tmpDir = new THREE.Vector3();

  // Linear sRGB chromaticity bases
  const skyR = 1.0, skyG = 0.94, skyB = 0.85;       // #FFF9EE north window
  const sageR = 0.11, sageG = 0.15, sageB = 0.085;  // #5D6B53 Kodagu misty sage wrap
  const floorR = 0.062, floorG = 0.048, floorB = 0.032; // #463E32 warm floor bounce
  const rimRR = 0.93, rimRG = 0.96, rimRB = 0.86;   // cool-warm rear rim

  for (let y = 0; y < height; y++) {
    // v=0 bottom (-Y), v=1 top (+Y) matching DataTexture flipY=true equirectangular layout
    const v = (y + 0.5) / height;
    const phi = (1.0 - v) * Math.PI; // 0 = zenith (+Y), PI = nadir (-Y)
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const theta = (u - 0.5) * Math.PI * 2.0;

      tmpDir.set(
        sinPhi * Math.sin(theta),
        cosPhi,
        sinPhi * Math.cos(theta)
      );

      // Continuous dome ambient gradient: warm floor bounce -> Kodagu misty sage horizon -> airy zenith
      const upT = clamp(cosPhi * 0.5 + 0.5, 0, 1);
      const horizonBand = Math.exp(-Math.pow(cosPhi / 0.34, 2));
      const baseAmb = 0.04 + upT * 0.14;

      let r = lerp(floorR, sageR * 1.1, smooth(clamp((cosPhi + 0.35) / 0.7, 0, 1))) * (0.85 + baseAmb);
      let g = lerp(floorG, sageG * 1.12, smooth(clamp((cosPhi + 0.35) / 0.7, 0, 1))) * (0.85 + baseAmb);
      let b = lerp(floorB, sageB * 1.1, smooth(clamp((cosPhi + 0.35) / 0.7, 0, 1))) * (0.85 + baseAmb);

      // Controlled zenith daylight wash (~60% lower so paper & green pods never clip!)
      const zenith = Math.pow(Math.max(0, cosPhi), 1.8) * 0.65;
      r += skyR * zenith;
      g += skyG * zenith;
      b += skyB * zenith;

      // Misty sage studio wrap band around equator
      const wrapGlow = horizonBand * 0.9;
      r += sageR * wrapGlow * 1.1;
      g += sageG * wrapGlow * 1.15;
      b += sageB * wrapGlow * 1.05;

      // Cosine north-window skylight (upper-left) + crisp narrow HDR specular peak
      const nDot = Math.max(0, tmpDir.dot(northDir));
      const softWindow = Math.pow(nDot, 3.2) * 1.4;
      const specHotspot = Math.pow(nDot, 28.0) * 9.5;
      r += skyR * (softWindow + specHotspot);
      g += skyG * (softWindow + specHotspot);
      b += skyB * (softWindow + specHotspot);

      // Gentle cool-neutral side fill card
      const fDot = Math.max(0, tmpDir.dot(fillDir));
      const sideFill = Math.pow(fDot, 4.5) * 0.45;
      r += 0.78 * sideFill;
      g += 0.85 * sideFill;
      b += 0.76 * sideFill;

      // Feathered rear specular rim arcs (edge separation for pods & dark roasted seeds)
      const rlDot = Math.max(0, tmpDir.dot(rimLeftDir));
      const rimLeft = Math.pow(rlDot, 16.0) * 4.5;
      r += skyR * rimLeft;
      g += skyG * rimLeft;
      b += skyB * rimLeft;

      const rrDot = Math.max(0, tmpDir.dot(rimRightDir));
      const rimRight = Math.pow(rrDot, 14.0) * 3.8;
      r += rimRR * rimRight;
      g += rimRG * rimRight;
      b += rimRB * rimRight;

      const floorGlow = Math.pow(Math.max(0, -cosPhi), 1.4) * 0.18;
      r += 0.34 * floorGlow;
      g += 0.29 * floorGlow;
      b += 0.22 * floorGlow;

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(18.0, Math.max(0.04, r));
      data[idx + 1] = Math.min(18.0, Math.max(0.04, g));
      data[idx + 2] = Math.min(18.0, Math.max(0.04, b));
      data[idx + 3] = 1.0;
    }
  }

  const hdriTex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  hdriTex.colorSpace = THREE.LinearSRGBColorSpace;
  hdriTex.mapping = THREE.EquirectangularReflectionMapping;
  hdriTex.minFilter = THREE.LinearFilter;
  hdriTex.magFilter = THREE.LinearFilter;
  hdriTex.generateMipmaps = false;
  hdriTex.flipY = true;
  hdriTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromEquirectangular(hdriTex);

  hdriTex.dispose();
  pmrem.dispose();
  return envTarget;
}

/**
 * Loads a real CC0 equirectangular studio softbox HDRI (.hdr) via RGBELoader
 * and prefilters it through PMREMGenerator. Returns a cancel cleanup function.
 */
export function loadStudioHDRIEnvironment(
  renderer: THREE.WebGLRenderer,
  url: string,
  onLoaded: (target: THREE.WebGLRenderTarget) => void
): () => void {
  let cancelled = false;
  const loader = new RGBELoader();
  loader.load(
    url,
    (hdrTex) => {
      if (cancelled) {
        hdrTex.dispose();
        return;
      }
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envTarget = pmrem.fromEquirectangular(hdrTex);
      hdrTex.dispose();
      pmrem.dispose();
      onLoaded(envTarget);
    },
    undefined,
    () => {
      // Keep synchronous calibrated fallback HDRI if fetch fails
    }
  );
  return () => {
    cancelled = true;
  };
}
