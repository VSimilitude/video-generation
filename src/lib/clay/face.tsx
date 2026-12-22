import React, { useMemo } from "react";
import * as THREE from "three";
import { useClayMat } from "./material";

// A face is modelled ONTO a body: every part is placed by the body's own
// surface function z = surf(x, y), so it wraps, and it turns with the head.
// Each character has its own FaceSpec (eye size, spacing, lids, brow weight,
// mouth), which is the point: the old kit gave everyone the same face.

export type Surf = (x: number, y: number) => number;

export type FaceSpec = {
  eyeR: number;
  eyeX: number;
  eyeY: number;
  /** How far the eyeball sticks out, 0..1 of its radius. */
  bulge?: number;
  iris?: string;
  pupil?: number;
  lid: string;
  /** Resting lid, 0 open .. 1 shut. */
  restLid?: number;
  lashes?: boolean;
  brow?: { color: string; len: number; thick: number; y: number };
  mouthY: number;
  mouthW: number;
  lip?: string;
  /** Lip roll thickness as a share of mouth width. */
  lipThick?: number;
  teeth?: boolean;
  cheek?: { color: string; x: number; y: number; r: number };
};

/** The pose of a face on one frame. Every number is animatable. */
export type FacePose = {
  /** Eye direction, -1..1 each. */
  lookX?: number;
  lookY?: number;
  /** Lids on top of the resting lid, 0..1. */
  lid?: number;
  lowerLid?: number;
  /** Brow height (+ up) and slant (+ worried, - cross); asym lifts the right one. */
  browY?: number;
  browTilt?: number;
  browAsym?: number;
  /** -1 frown .. 1 smile; 0 is level. */
  smile?: number;
  /** 0 shut .. 1 wide open. */
  open?: number;
  /** Mouth width multiplier, e.g. 0.5 for an "oh". */
  wide?: number;
  mouthX?: number;
};

function mouthShape(w: number, open: number, smile: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const cy = smile * w * 0.22;
  const top = cy * -0.55 + open * w * 0.1;
  const bot = -cy * 0.75 - open * w * 0.62 - w * 0.055;
  s.moveTo(-hw, cy);
  s.bezierCurveTo(-hw * 0.55, top, hw * 0.55, top, hw, cy);
  s.bezierCurveTo(hw * 0.95, bot, -hw * 0.95, bot, -hw, cy);
  return s;
}

function wrap(geo: THREE.BufferGeometry, surf: Surf, ox: number, oy: number, lift: number) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + ox;
    const y = p.getY(i) + oy;
    p.setXYZ(i, x, y, surf(x, y) + lift + p.getZ(i));
  }
  geo.computeVertexNormals();
  // a fan's centre has no normal of its own: point everything outward (+z)
  const nn = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < nn.count; i++) {
    if (nn.getZ(i) < 0) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
    if (Math.abs(nn.getX(i)) + Math.abs(nn.getY(i)) + Math.abs(nn.getZ(i)) < 0.5) nn.setXYZ(i, 0, 0, 1);
  }
  return geo;
}

/** A filled 2D shape as a fine grid clipped to the outline, so it can bend. */
function filled(shape: THREE.Shape, n = 40): THREE.BufferGeometry {
  const pts = shape.getPoints(n);
  const c = pts.reduce((a, b) => a.add(b), new THREE.Vector2()).divideScalar(pts.length);
  const rings = 8;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let r = 0; r <= rings; r++)
    for (const p of pts) pos.push(c.x + ((p.x - c.x) * r) / rings, c.y + ((p.y - c.y) * r) / rings, 0);
  const m = pts.length;
  for (let r = 0; r < rings; r++)
    for (let i = 0; i < m; i++) {
      const a = r * m + i, b = r * m + ((i + 1) % m), d = a + m, e = b + m;
      idx.push(a, d, b, b, d, e);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

const Eye: React.FC<{ s: FaceSpec; side: 1 | -1; pose: FacePose; surf: Surf }> = ({ s, side, pose, surf }) => {
  const x = side * s.eyeX;
  const z = surf(x, s.eyeY) - s.eyeR * (1 - (s.bulge ?? 0.45));
  const lid = Math.min(1, (s.restLid ?? 0.12) + (pose.lid ?? 0));
  const low = pose.lowerLid ?? 0;
  const lidMat = useClayMat({ color: s.lid, scale: 5, side: THREE.DoubleSide });
  const pr = s.pupil ?? 0.56;
  const lx = (pose.lookX ?? 0) * 0.5;
  const ly = (pose.lookY ?? 0) * 0.42;
  const R = s.eyeR;
  return (
    <group position={[x, s.eyeY, z]} rotation={[0, side * 0.1, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[R, 40, 32]} />
        <meshPhysicalMaterial color="#fbf6ea" roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.2} />
      </mesh>
      <group rotation={[-ly, lx, 0]}>
        {/* iris and pupil are caps of slightly larger spheres */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[R * 1.012, 36, 16, 0, Math.PI * 2, 0, pr]} />
          <meshPhysicalMaterial color={s.iris ?? "#4a3524"} roughness={0.25} clearcoat={1} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[R * 1.022, 36, 16, 0, Math.PI * 2, 0, pr * 0.72]} />
          <meshPhysicalMaterial color="#17131c" roughness={0.2} clearcoat={1} />
        </mesh>
      </group>
      {/* catchlight: stays put when the eye turns, as a reflection does */}
      <mesh position={[-R * 0.26, R * 0.36, R * 0.93]}>
        <sphereGeometry args={[R * 0.13, 16, 12]} />
        <meshBasicMaterial color="#fffdf5" toneMapped={false} />
      </mesh>
      {/* lids: shells that rotate shut */}
      <mesh rotation={[-1.25 + lid * 1.72, 0, 0]} material={lidMat} castShadow>
        <sphereGeometry args={[R * 1.09, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh rotation={[Math.PI + 1.3 - low * 1.0, 0, 0]} material={lidMat}>
        <sphereGeometry args={[R * 1.07, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {s.lashes
        ? [-0.5, 0, 0.5].map((a) => (
            <group key={a} rotation={[-1.25 + lid * 1.72, 0, 0]}>
              <group rotation={[0, a + side * 0.25, 0]}>
                <mesh position={[0, 0.02, R * 1.2]} rotation={[Math.PI / 2 - 0.5, 0, 0]}>
                  <capsuleGeometry args={[R * 0.045, R * 0.26, 4, 8]} />
                  <meshStandardMaterial color="#2c2433" roughness={0.8} />
                </mesh>
              </group>
            </group>
          ))
        : null}
    </group>
  );
};

export const ClayFace: React.FC<{ spec: FaceSpec; surf: Surf; pose: FacePose }> = ({ spec: s, surf, pose }) => {
  const w = s.mouthW * (pose.wide ?? 1);
  const open = pose.open ?? 0;
  const smile = pose.smile ?? 0.4;
  const mx = pose.mouthX ?? 0;
  const key = [w, open, smile, mx].map((v) => v.toFixed(3)).join();
  const { inside, lip, tongue, teeth } = useMemo(() => {
    const sh = mouthShape(w, open, smile);
    const inside = wrap(filled(sh), surf, mx, s.mouthY, 0.004);
    // lip: a clay roll laid along the outline
    const pts = sh.getPoints(20).map((p) => new THREE.Vector3(p.x + mx, p.y + s.mouthY, surf(p.x + mx, p.y + s.mouthY) + 0.006));
    const lip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 90, s.mouthW * (s.lipThick ?? 0.05), 10, true);
    const cy = smile * w * 0.22;
    const bot = -cy * 0.75 - open * w * 0.62;
    let tongue: THREE.BufferGeometry | null = null;
    let teeth: THREE.BufferGeometry | null = null;
    if (open > 0.12) {
      const t = new THREE.Shape();
      t.absellipse(0, bot * 0.62, w * 0.24, open * w * 0.17, 0, Math.PI * 2, false, 0);
      tongue = wrap(filled(t), surf, mx, s.mouthY, 0.012);
      if (s.teeth) {
        const q = new THREE.Shape();
        const ty = cy * 0.02 + open * w * 0.03;
        q.moveTo(-w * 0.36, ty + cy * 0.45);
        q.quadraticCurveTo(0, ty - cy * 0.5, w * 0.36, ty + cy * 0.45);
        q.lineTo(w * 0.33, ty - open * w * 0.13 + cy * 0.3);
        q.quadraticCurveTo(0, ty - open * w * 0.2 - cy * 0.5, -w * 0.33, ty - open * w * 0.13 + cy * 0.3);
        q.closePath();
        teeth = wrap(filled(q), surf, mx, s.mouthY, 0.014);
      }
    }
    return { inside, lip, tongue, teeth };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, surf, s]);
  const lipMat = useClayMat({ color: s.lip ?? s.lid, scale: 6 });
  const browMat = useClayMat({ color: s.brow?.color ?? "#333", scale: 8, rough: 0.9 });
  return (
    <group>
      <Eye s={s} side={-1} pose={pose} surf={surf} />
      <Eye s={s} side={1} pose={pose} surf={surf} />
      <mesh geometry={inside}>
        <meshStandardMaterial color="#5a1f2b" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {tongue ? (
        <mesh geometry={tongue}>
          <meshStandardMaterial color="#e2747c" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {teeth ? (
        <mesh geometry={teeth}>
          <meshStandardMaterial color="#fff8ea" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      <mesh geometry={lip} material={lipMat} />
      {s.brow
        ? ([-1, 1] as const).map((side) => {
            const b = s.brow!;
            const y = b.y + (pose.browY ?? 0) * s.eyeR * 0.7 + (side === 1 ? (pose.browAsym ?? 0) * s.eyeR * 0.6 : 0);
            const x = side * s.eyeX;
            return (
              <mesh
                key={side}
                position={[x, y, surf(x, Math.min(y, b.y)) + b.thick * 0.7]}
                rotation={[0, side * 0.25, Math.PI / 2 - side * (0.1 + (pose.browTilt ?? 0) * 0.55)]}
                material={browMat}
                castShadow
              >
                <capsuleGeometry args={[b.thick, b.len, 6, 14]} />
              </mesh>
            );
          })
        : null}
      {s.cheek
        ? ([-1, 1] as const).map((side) => {
            const c = s.cheek!;
            return (
              <Cheek key={side} surf={surf} x={side * c.x} y={c.y} r={c.r} color={c.color} />
            );
          })
        : null}
    </group>
  );
};

const Cheek: React.FC<{ surf: Surf; x: number; y: number; r: number; color: string }> = ({ surf, x, y, r, color }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.absellipse(0, 0, r, r * 0.75, 0, Math.PI * 2, false, 0);
    return wrap(filled(s), surf, x, y, 0.006);
  }, [surf, x, y, r]);
  const mat = useClayMat({ color, scale: 6, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  return <mesh geometry={g} material={mat} />;
};
