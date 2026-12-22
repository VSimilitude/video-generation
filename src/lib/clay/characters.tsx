import React, { useMemo } from "react";
import * as THREE from "three";
import { ClayFace, type FacePose, type FaceSpec, type Surf } from "./face";
import { useClayMat } from "./material";

// Bodies. Each is about one unit in radius, faces +z, stands on y = -1 unless
// noted. A body supplies geometry, a surface function for its face, and limbs.

export type V3 = [number, number, number];
export type BodyProps = {
  position?: V3;
  rotation?: V3;
  scale?: number;
  /** Squash (+) and stretch (-), volume kept. */
  squash?: number;
  pose?: FacePose;
};

const Rig: React.FC<React.PropsWithChildren<BodyProps & { foot?: number }>> = ({ position, rotation, scale = 1, squash = 0, foot = -1, children }) => {
  const sy = 1 - squash;
  const sx = 1 / Math.sqrt(sy);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, foot * (1 - sy), 0]} scale={[sx, sy, sx]}>
        {children}
      </group>
    </group>
  );
};

/** A limb: a clay sausage through points, with a rounded hand or foot. */
export const Limb: React.FC<{ pts: V3[]; r?: number; color: string; hand?: number }> = ({ pts, r = 0.085, color, hand = 0.14 }) => {
  const k = JSON.stringify(pts);
  const geo = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 28, r, 14),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [k, r],
  );
  const mat = useClayMat({ color, scale: 5 });
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh position={pts[pts.length - 1]} material={mat} castShadow>
        <sphereGeometry args={[hand, 24, 18]} />
      </mesh>
    </group>
  );
};

// --- the Moon --------------------------------------------------------------

/** Craters: direction (unnormalised), angular radius, depth. Face side kept clear. */
const CRATERS: [V3, number, number][] = [
  [[-0.75, 0.62, 0.45], 0.24, 0.05], [[0.72, 0.7, 0.35], 0.17, 0.045], [[0.93, -0.1, 0.42], 0.2, 0.05],
  [[-0.92, -0.25, 0.4], 0.17, 0.045], [[0.12, 0.97, 0.36], 0.15, 0.04], [[-0.5, -0.82, 0.4], 0.22, 0.05],
  [[0.55, -0.82, 0.3], 0.16, 0.04], [[0.35, 0.86, 0.62], 0.07, 0.025], [[-0.95, 0.2, 0.3], 0.1, 0.03],
  [[0.1, -0.95, 0.35], 0.1, 0.03], [[0.82, 0.42, 0.5], 0.08, 0.025], [[-0.4, 0.88, 0.4], 0.08, 0.025],
  [[0.3, 0.3, -1], 0.34, 0.07], [[-0.6, -0.1, -0.9], 0.26, 0.06], [[0.7, -0.4, -0.8], 0.22, 0.05],
  [[-0.2, 0.75, -0.7], 0.2, 0.05], [[0.0, -0.6, -0.9], 0.28, 0.06], [[-0.85, 0.5, -0.4], 0.18, 0.05],
  [[0.95, 0.25, -0.35], 0.19, 0.05], [[-0.7, -0.65, -0.5], 0.17, 0.04],
];

let moonGeo: THREE.BufferGeometry | null = null;
function getMoonGeo(): THREE.BufferGeometry {
  if (moonGeo) return moonGeo;
  const g = new THREE.SphereGeometry(1, 220, 160);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const cs = CRATERS.map(([d, r, h]) => ({ d: new THREE.Vector3(...d).normalize(), r, h }));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let h = 0;
    for (const c of cs) {
      const t = Math.acos(Math.min(1, v.dot(c.d))) / c.r;
      if (t < 1.45) {
        const bowl = t < 1 ? -c.h * (1 - t * t) * 1.1 : 0;
        const rim = c.h * 0.62 * Math.exp(-Math.pow((t - 1) / 0.17, 2));
        h += bowl + rim;
      }
    }
    p.setXYZ(i, v.x * (1 + h), v.y * (1 + h), v.z * (1 + h));
  }
  g.computeVertexNormals();
  return (moonGeo = g);
}
const sphereSurf: Surf = (x, y) => Math.sqrt(Math.max(0.02, 1 - x * x - y * y));

const MOON_FACE: FaceSpec = {
  eyeR: 0.185, eyeX: 0.29, eyeY: 0.14, bulge: 0.42, iris: "#3f5f8c", pupil: 0.62,
  lid: "#c9c2b4", restLid: 0.34, brow: { color: "#6f6660", len: 0.2, thick: 0.042, y: 0.46 },
  mouthY: -0.36, mouthW: 0.44, lip: "#8f7f78", lipThick: 0.07,
};
export const Moon: React.FC<BodyProps & { glow?: number }> = (p) => {
  const mat = useClayMat({ color: "#e6dfd0", color2: "#aaa396", mix: 0.62, scale: 2.4, dent: 0.3, tooth: 0.3, rough: 0.95, rim: 0, sheen: 0 });
  return (
    <Rig {...p} foot={0}>
      <mesh geometry={getMoonGeo()} material={mat} castShadow receiveShadow />
      <ClayFace spec={MOON_FACE} surf={sphereSurf} pose={p.pose ?? {}} />
    </Rig>
  );
};

// --- Drip ------------------------------------------------------------------

const dripR = (y: number): number => {
  // ball of radius .82 centred at y=-.18, drawn up to a point at y=1.18
  const by = -0.18, R = 0.82;
  if (y <= by + 0.3) return Math.sqrt(Math.max(0, R * R - (y - by) * (y - by)));
  const y0 = by + 0.3, r0 = Math.sqrt(R * R - 0.09);
  const t = (y - y0) / (1.18 - y0);
  return Math.max(0.0, r0 * (1 - t) * (1 - t * 0.35) * (1 + t * 0.12));
};
let dripGeo: THREE.BufferGeometry | null = null;
function getDripGeo(): THREE.BufferGeometry {
  if (dripGeo) return dripGeo;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 90; i++) {
    const y = -1 + (2.18 * i) / 90;
    pts.push(new THREE.Vector2(Math.max(0.0001, dripR(y)), y));
  }
  const g = new THREE.LatheGeometry(pts, 80);
  // the tip flops over like a cowlick
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const t = Math.max(0, (p.getY(i) - 0.45) / 0.73);
    p.setX(i, p.getX(i) + 0.3 * t * t);
  }
  g.computeVertexNormals();
  return (dripGeo = g);
}
const dripSurf: Surf = (x, y) => Math.sqrt(Math.max(0.02, dripR(y) ** 2 - x * x));
const DRIP_FACE: FaceSpec = {
  eyeR: 0.25, eyeX: 0.3, eyeY: 0.08, bulge: 0.5, iris: "#1d5d86", pupil: 0.66, lid: "#3fb2dd", restLid: 0.02,
  brow: { color: "#12507a", len: 0.13, thick: 0.035, y: 0.47 }, mouthY: -0.36, mouthW: 0.36, lip: "#2388b8",
  cheek: { color: "#ff9fae", x: 0.52, y: -0.24, r: 0.1 },
};
export const Drip: React.FC<BodyProps & { armL?: V3; armR?: V3 }> = (p) => {
  const body = useClayMat({ color: "#4cc3ea", color2: "#2f9fd2", mix: 0.5, scale: 2.2, rough: 0.34, rim: 0.4, rimColor: "#bff1ff", tooth: 0.05 });
  const aL = p.armL ?? [-1.05, -0.55, 0.15];
  const aR = p.armR ?? [1.05, -0.55, 0.15];
  return (
    <Rig {...p}>
      <mesh geometry={getDripGeo()} material={body} castShadow receiveShadow />
      <ClayFace spec={DRIP_FACE} surf={dripSurf} pose={p.pose ?? {}} />
      <Limb color="#38aedb" pts={[[-0.7, -0.3, 0.1], [(aL[0] - 0.7) / 2 - 0.12, (aL[1] - 0.3) / 2, aL[2]], aL]} />
      <Limb color="#38aedb" pts={[[0.7, -0.3, 0.1], [(aR[0] + 0.7) / 2 + 0.12, (aR[1] - 0.3) / 2, aR[2]], aR]} />
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, -1.0, 0.2]} scale={[1, 0.6, 1.35]} material={body} castShadow>
          <sphereGeometry args={[0.2, 24, 16]} />
        </mesh>
      ))}
    </Rig>
  );
};

// --- Sunny -----------------------------------------------------------------

const sunSurf: Surf = (x, y) => 0.62 * Math.sqrt(Math.max(0.02, 1 - x * x - y * y));
const SUNNY_FACE: FaceSpec = {
  eyeR: 0.2, eyeX: 0.3, eyeY: 0.26, bulge: 0.5, iris: "#7a4a12", pupil: 0.5, lid: "#f2a21c", restLid: 0.18,
  brow: { color: "#8a4a10", len: 0.27, thick: 0.062, y: 0.6 }, mouthY: -0.2, mouthW: 0.98, lip: "#e08a18", teeth: true,
  cheek: { color: "#ff7a4a", x: 0.66, y: -0.04, r: 0.13 },
};
export const Sunny: React.FC<BodyProps & { spin?: number; flare?: number; glow?: number }> = (p) => {
  const g = p.glow ?? 0.95;
  const body = useClayMat({ color: "#ffc53a", color2: "#ffae1f", mix: 0.6, scale: 2, selfLit: g, rim: 0.5, rimColor: "#fff0b0" });
  const ray = useClayMat({ color: "#ff9d2a", color2: "#ff7f1c", mix: 0.5, scale: 3, selfLit: g });
  const n = 14;
  return (
    <Rig {...p} foot={0}>
      <mesh material={body} scale={[1, 1, 0.62]}>
        <sphereGeometry args={[1, 72, 56]} />
      </mesh>
      <group rotation={[0, 0, p.spin ?? 0]}>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          const long = i % 2 === 0;
          const len = (long ? 0.62 : 0.42) * (1 + (p.flare ?? 0) * (long ? 0.3 : 0.5));
          const r = 1.04 + len / 2;
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, -0.06]} rotation={[0, 0, a - Math.PI / 2]} scale={[1, 1, 0.55]} material={ray}>
              <coneGeometry args={[long ? 0.21 : 0.17, len, 20, 8]} />
            </mesh>
          );
        })}
      </group>
      <ClayFace spec={SUNNY_FACE} surf={sunSurf} pose={{ smile: 0.9, open: 0.4, ...p.pose }} />
    </Rig>
  );
};

// --- Cloudia ---------------------------------------------------------------

const PUFFS: [number, number, number, number][] = [
  [0, 0.02, 0, 0.74], [-0.72, -0.16, -0.05, 0.52], [0.74, -0.14, -0.05, 0.54], [-0.4, 0.42, -0.12, 0.5],
  [0.34, 0.5, -0.12, 0.54], [-1.12, -0.32, -0.1, 0.34], [1.16, -0.3, -0.1, 0.35], [0, -0.3, 0.05, 0.6],
];
const cloudSurf: Surf = (x, y) => {
  let z = 0.1;
  for (const [cx, cy, cz, r] of PUFFS) {
    const d = r * r - (x - cx) ** 2 - (y - cy) ** 2;
    if (d > 0) z = Math.max(z, cz + Math.sqrt(d));
  }
  return z;
};
const CLOUDIA_FACE: FaceSpec = {
  eyeR: 0.17, eyeX: 0.27, eyeY: 0.14, bulge: 0.5, iris: "#5b4a86", pupil: 0.56, lid: "#b9a5d8", restLid: 0.36, lashes: true,
  brow: { color: "#7d7596", len: 0.16, thick: 0.02, y: 0.42 }, mouthY: -0.22, mouthW: 0.3, lip: "#d8487c",
  cheek: { color: "#f5a3bd", x: 0.5, y: -0.1, r: 0.1 },
};
export const Cloudia: React.FC<BodyProps & { tint?: string }> = (p) => {
  const mat = useClayMat({ color: p.tint ?? "#f0eef5", color2: "#cfd3e4", mix: 0.5, scale: 2.4, tooth: 0.2, rough: 0.95, rim: 0.25 });
  const bow = useClayMat({ color: "#ee4f8b", scale: 5 });
  return (
    <Rig {...p}>
      {PUFFS.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} material={mat} castShadow receiveShadow>
          <sphereGeometry args={[r, 48, 36]} />
        </mesh>
      ))}
      <ClayFace spec={CLOUDIA_FACE} surf={cloudSurf} pose={p.pose ?? {}} />
      <group position={[0, -0.62, 0.62]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.2, 0, 0]} rotation={[0, 0, s * (Math.PI / 2)]} scale={[1, 1, 0.6]} material={bow} castShadow>
            <coneGeometry args={[0.17, 0.32, 24]} />
          </mesh>
        ))}
        <mesh material={bow} position={[0, 0, 0.05]} castShadow>
          <sphereGeometry args={[0.09, 20, 16]} />
        </mesh>
      </group>
    </Rig>
  );
};

// --- the kid ---------------------------------------------------------------
// Never speaks, face never shown: seen from behind or from the side, but now a
// person in pyjamas instead of a black cut-out.
export const Kid: React.FC<BodyProps & { headTurn?: number; headTilt?: number; armL?: V3; armR?: V3 }> = (p) => {
  const skin = useClayMat({ color: "#d99a72", scale: 4 });
  const hair = useClayMat({ color: "#5b3422", color2: "#7a4a2e", mix: 0.7, scale: 6, dent: 0.6, tooth: 0.5 });
  const pj = useClayMat({ color: "#d9584f", color2: "#c74a45", mix: 0.4, scale: 3, tooth: 0.3 });
  const dot = useClayMat({ color: "#ffe2a8", scale: 5 });
  return (
    <Rig {...p}>
      <mesh position={[0, -0.42, 0]} material={pj} castShadow receiveShadow scale={[1, 1, 0.82]}>
        <capsuleGeometry args={[0.4, 0.42, 14, 36]} />
      </mesh>
      {[[-0.2, -0.2], [0.18, -0.36], [-0.12, -0.56], [0.24, -0.68], [0.02, -0.12]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, -Math.sqrt(0.16 - x * x) * 0.82 - 0.0]} scale={[1, 1, 0.4]} material={dot}>
          <sphereGeometry args={[0.05, 14, 10]} />
        </mesh>
      ))}
      <group position={[0, 0.42, 0]} rotation={[p.headTilt ?? 0, p.headTurn ?? 0, 0]}>
        <mesh material={skin} castShadow>
          <sphereGeometry args={[0.44, 40, 30]} />
        </mesh>
        <mesh material={hair} position={[0, 0.07, -0.05]} castShadow>
          <sphereGeometry args={[0.47, 40, 30]} />
        </mesh>
        {[[0, 0.5, -0.1, 0.17], [-0.2, 0.46, -0.05, 0.16], [0.22, 0.44, -0.12, 0.17], [0.06, 0.36, -0.36, 0.17], [-0.3, 0.2, -0.32, 0.16], [0.32, 0.16, -0.3, 0.16], [0.02, 0.08, -0.46, 0.17]].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} material={hair} castShadow>
            <sphereGeometry args={[r, 20, 14]} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.45, -0.04, 0.02]} scale={[0.5, 1, 0.8]} material={skin}>
            <sphereGeometry args={[0.11, 18, 14]} />
          </mesh>
        ))}
      </group>
      <Limb color="#d9584f" r={0.12} hand={0.12} pts={[[-0.34, -0.2, 0], ...(p.armL ? [[(p.armL[0] - 0.34) / 2 - 0.08, (p.armL[1] - 0.2) / 2, p.armL[2] / 2] as V3, p.armL] : [[-0.52, -0.5, 0.05] as V3, [-0.5, -0.8, 0.12] as V3])]} />
      <Limb color="#d9584f" r={0.12} hand={0.12} pts={[[0.34, -0.2, 0], ...(p.armR ? [[(p.armR[0] + 0.34) / 2 + 0.08, (p.armR[1] - 0.2) / 2, p.armR[2] / 2] as V3, p.armR] : [[0.52, -0.5, 0.05] as V3, [0.5, -0.8, 0.12] as V3])]} />
      {[-0.19, 0.19].map((x) => (
        <mesh key={x} position={[x, -1.05, 0.08]} scale={[1, 0.7, 1.4]} material={skin} castShadow>
          <sphereGeometry args={[0.15, 20, 14]} />
        </mesh>
      ))}
    </Rig>
  );
};
