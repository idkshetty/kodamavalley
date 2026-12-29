import * as THREE from 'three';

/**
 * Zero-GC dynamic cylindrical cord mesh driven by a CatmullRomCurve3 and
 * parallel-transport frames so sharp bends never twist or pinch normals.
 * Supports tapered cut tips and in-place BufferAttribute updates for 60fps
 * scroll-scrubbed rope untying animations.
 */
export class DynamicCordMesh {
  public readonly mesh: THREE.Mesh;
  private readonly geometry: THREE.BufferGeometry;
  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly segments: number;
  private readonly radialSegs: number;
  private readonly uvRepeat: number;

  // Scratch vectors reused on every update to eliminate per-frame allocations
  private readonly curvePoints: THREE.Vector3[] = [];
  private readonly tangents: THREE.Vector3[] = [];
  private readonly normalVec = new THREE.Vector3();
  private readonly binormalVec = new THREE.Vector3();
  private readonly refVec = new THREE.Vector3();
  private readonly prevTan = new THREE.Vector3();
  private readonly curTan = new THREE.Vector3();
  private readonly rotAxis = new THREE.Vector3();
  private readonly quat = new THREE.Quaternion();
  private readonly tempV = new THREE.Vector3();
  private readonly tempN = new THREE.Vector3();

  constructor(
    material: THREE.Material,
    segments = 40,
    radialSegs = 8,
    uvRepeat = 6
  ) {
    this.segments = Math.max(4, segments);
    this.radialSegs = Math.max(5, radialSegs);
    this.uvRepeat = uvRepeat;

    const ringCount = this.segments + 1;
    const stride = this.radialSegs + 1;
    const vertCount = ringCount * stride;

    this.positions = new Float32Array(vertCount * 3);
    this.normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices: number[] = [];

    for (let i = 0; i < ringCount; i++) {
      const u = (i / this.segments) * this.uvRepeat;
      for (let j = 0; j < stride; j++) {
        const v = j / this.radialSegs;
        const uvIdx = (i * stride + j) * 2;
        uvs[uvIdx] = u;
        uvs[uvIdx + 1] = v;
      }
      this.curvePoints.push(new THREE.Vector3());
      this.tangents.push(new THREE.Vector3(0, 1, 0));
    }

    for (let i = 0; i < this.segments; i++) {
      for (let j = 0; j < this.radialSegs; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + (j + 1);
        const d = i * stride + (j + 1);
        // Outward winding around tangent -> normal x binormal
        indices.push(a, d, b, b, d, c);
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(indices);

    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /**
   * Rebuilds vertex positions and smooth parallel-transport normals in place.
   */
  public update(
    controlPoints: THREE.Vector3[],
    radius: number,
    taperStart = false,
    taperEnd = false,
    tension = 0.35,
    closed = false
  ): void {
    if (controlPoints.length < 2) return;

    const curve = new THREE.CatmullRomCurve3(controlPoints, closed, 'catmullrom', tension);
    const ringCount = this.segments + 1;
    const stride = this.radialSegs + 1;

    for (let i = 0; i < ringCount; i++) {
      const t = i / this.segments;
      curve.getPoint(t, this.curvePoints[i]);
      curve.getTangent(t, this.tangents[i]);
      if (this.tangents[i].lengthSq() < 1e-8) {
        this.tangents[i].set(0, 1, 0);
      } else {
        this.tangents[i].normalize();
      }
    }

    // Initial orthogonal normal frame with safe fallback when tangent aligns near Y
    const t0 = this.tangents[0];
    this.refVec.set(0, 1, 0);
    if (Math.abs(t0.dot(this.refVec)) > 0.92) {
      this.refVec.set(1, 0, 0);
    }
    this.normalVec.crossVectors(t0, this.refVec).normalize();

    for (let i = 0; i < ringCount; i++) {
      const t = i / this.segments;
      this.curTan.copy(this.tangents[i]);

      if (i > 0) {
        this.prevTan.copy(this.tangents[i - 1]);
        const dot = Math.max(-1, Math.min(1, this.prevTan.dot(this.curTan)));
        if (dot < 0.99999) {
          this.rotAxis.crossVectors(this.prevTan, this.curTan);
          if (this.rotAxis.lengthSq() > 1e-10) {
            this.rotAxis.normalize();
            const angle = Math.acos(dot);
            this.quat.setFromAxisAngle(this.rotAxis, angle);
            this.normalVec.applyQuaternion(this.quat).normalize();
          }
        }
      }

      // Re-orthogonalize against floating point drift
      const proj = this.normalVec.dot(this.curTan);
      this.normalVec.addScaledVector(this.curTan, -proj);
      if (this.normalVec.lengthSq() < 1e-8) {
        this.refVec.set(Math.abs(this.curTan.y) > 0.9 ? 1 : 0, Math.abs(this.curTan.y) > 0.9 ? 0 : 1, 0);
        this.normalVec.crossVectors(this.curTan, this.refVec).normalize();
      } else {
        this.normalVec.normalize();
      }
      this.binormalVec.crossVectors(this.curTan, this.normalVec).normalize();

      // Natural frayed taper on free cut rope ends
      let r = radius;
      if (taperStart && t < 0.08) {
        r *= 0.25 + 0.75 * (t / 0.08);
      }
      if (taperEnd && t > 0.92) {
        r *= 0.25 + 0.75 * ((1 - t) / 0.08);
      }

      const center = this.curvePoints[i];
      for (let j = 0; j < stride; j++) {
        const theta = (j / this.radialSegs) * Math.PI * 2;
        const ca = Math.cos(theta);
        const sa = Math.sin(theta);

        this.tempN
          .set(0, 0, 0)
          .addScaledVector(this.normalVec, ca)
          .addScaledVector(this.binormalVec, sa)
          .normalize();

        this.tempV.copy(center).addScaledVector(this.tempN, r);

        const idx = (i * stride + j) * 3;
        this.positions[idx] = this.tempV.x;
        this.positions[idx + 1] = this.tempV.y;
        this.positions[idx + 2] = this.tempV.z;

        this.normals[idx] = this.tempN.x;
        this.normals[idx + 1] = this.tempN.y;
        this.normals[idx + 2] = this.tempN.z;
      }
    }

    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    const normAttr = this.geometry.attributes.normal as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.geometry.dispose();
  }
}
