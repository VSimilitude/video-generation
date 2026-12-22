import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { Stage } from "../../lib/clay/Stage";
import { useClayMat } from "../../lib/clay/material";
import { DripArt, KidArt, MoonArt, Soft, type Light } from "../../lib/cute/cast";

// Option A (frames 0-89): illustrated. Option B (90-179): the same drawings as
// paper puppets standing in a lit set.
const moonlight: Light = { x: 0.8, y: -0.75, shade: "#2a2466", rim: "#fff3cf", k: 0.95 };
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

const House: React.FC<{ light: Light }> = ({ light }) => (
  <g>
    <rect x={62} y={-318} width={44} height={90} rx={8} fill="#8d5470" />
    <Soft id="hw" size={190} light={light} fill="#d9a184" d="M -150 -160 Q 0 -176 150 -160 L 158 60 Q 0 76 -158 60 Z" />
    <Soft id="hr" size={200} light={light} fill="#b0506a" d="M -204 -138 C -150 -176 -70 -280 -6 -310 Q 6 -314 16 -306 C 80 -270 160 -180 204 -138 Q 208 -120 190 -122 Q 0 -146 -190 -122 Q -208 -120 -204 -138 Z">
      {[-1, 0, 1, 2].map((r) => <path key={r} d={`M -210 ${-160 - r * 36} ${Array.from({ length: 12 }, () => "q 17 16 35 0").join(" ")}`} stroke="#8f3d58" strokeWidth={6} fill="none" opacity={0.6} />)}
    </Soft>
    <rect x={24} y={-104} width={88} height={88} rx={18} fill="#ffdf8a" /><path d="M 68 -104 v 88 M 24 -60 h 88" stroke="#a85f52" strokeWidth={9} />
    <path d="M -98 64 v -94 q 0 -46 42 -46 q 42 0 42 46 v 94 Z" fill="#6f4468" /><circle cx={-28} cy={2} r={6} fill="#ffdf8a" />
  </g>
);

const Illustrated: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 10);
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#26235f" /><stop offset=".55" stopColor="#5a4a9c" /><stop offset="1" stopColor="#e59ab0" /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#fff2c2" stopOpacity=".75" /><stop offset=".35" stopColor="#ffd9b0" stopOpacity=".28" /><stop offset="1" stopColor="#ffd9b0" stopOpacity="0" /></radialGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7cc4" /><stop offset="1" stopColor="#33488f" /></linearGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3f7f78" /><stop offset=".6" stopColor="#58a585" /><stop offset="1" stopColor="#3b6f79" /></linearGradient>
        <radialGradient id="win"><stop offset="0" stopColor="#ffd98a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="14" /></filter><filter id="soft2"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .5 .5 0 0 -.28" /></filter>
      </defs>
      <rect width={1920} height={760} fill="url(#sky)" />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 1920} cy={rnd(i, 2) * 470} r={1.6 + rnd(i, 3) ** 3 * 4} fill="#fff3cf" opacity={0.45 + 0.45 * Math.sin(f / 14 + i)} />)}
      <g fill="#c78fc0" opacity={0.5} filter="url(#soft2)"><path d="M 90 560 q 60 -58 130 -22 q 60 -66 140 -8 q 74 -26 96 30 Z" /><path d="M 1480 520 q 50 -46 110 -18 q 60 -52 120 0 q 60 -14 80 18 Z" /></g>
      <circle cx={1270} cy={300} r={520} fill="url(#halo)" />
      <g transform={`translate(1270 ${300 + bob * 3}) scale(1.75) rotate(-6)`}><MoonArt id="mA" phase={0.87} mood={{ look: [-0.5, 0.6], smile: 0.9 }} /></g>
      <rect y={690} width={1920} height={390} fill="url(#sea)" />
      <g transform="translate(560 696)"><path d="M -170 0 C -110 -30 -70 -150 -40 -168 Q 0 -150 40 -168 C 70 -150 110 -30 170 0 Z" fill="#55447f" /><path d="M -40 -168 Q 0 -150 40 -168 Q 34 -120 14 -132 Q 0 -96 -14 -134 Q -34 -124 -40 -168Z" fill="#ff9a5c" /><circle cx={-24} cy={-76} r={8} fill="#231c40" /><circle cx={24} cy={-76} r={8} fill="#231c40" /><path d="M -9 -62 q 9 7 18 0" stroke="#231c40" strokeWidth={4} fill="none" strokeLinecap="round" /></g>
      {Array.from({ length: 26 }, (_, i) => { const y = 706 + i * 10; const w = 26 + i * 6; return <rect key={i} x={1270 - w / 2 + (rnd(i, 5) - 0.5) * (50 + i * 5) + Math.sin(f / 12 + i) * 6} y={y} width={w} height={5} rx={2.5} fill="#ffeec0" opacity={0.75 - i * 0.02} />; })}
      <path d="M -60 1100 L -60 850 C 260 730 560 742 900 800 C 1260 860 1620 830 1980 930 L 1980 1100 Z" fill="url(#hill)" />
      <path d="M -60 850 C 260 730 560 742 900 800 C 1260 860 1620 830 1980 930" stroke="#d9efb0" strokeWidth={9} fill="none" opacity={0.75} />
      <ellipse cx={455} cy={850} rx={330} ry={120} fill="url(#win)" />
      <g transform="translate(330 800) scale(1.12)"><House light={moonlight} /></g>
      {Array.from({ length: 90 }, (_, i) => { const x = rnd(i, 7) * 1920, y = 880 + rnd(i, 8) * 200; return <path key={i} d={`M ${x} ${y} q -3 -14 -9 -20 M ${x} ${y} q 1 -16 1 -26 M ${x} ${y} q 4 -14 10 -19`} stroke={i % 3 ? "#2f6a68" : "#86cf9a"} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />; })}
      {[[720, 990], [1130, 1010], [1500, 960], [1720, 1020], [620, 1040]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-9} rx={6} ry={9} transform={`rotate(${a})`} fill={i % 2 ? "#ffc4d6" : "#fff0d0"} />)}<circle r={5} fill="#ffb44d" /></g>)}
      <g fill="#1e2456" opacity={0.4} filter="url(#soft2)"><ellipse cx={850} cy={972} rx={150} ry={20} /><ellipse cx={1205} cy={990} rx={140} ry={18} /></g>
      <g transform="translate(890 818) scale(.98)"><KidArt id="kA" light={moonlight} wave={f / 6} /></g>
      <g transform={`translate(1240 ${862 - Math.abs(bob) * 6}) scale(${1.02 + bob * 0.012} ${1.02 - bob * 0.012})`}><DripArt id="dA" light={moonlight} wave={f / 5} mood={{ look: [0.35, -0.8], open: 0.55 }} /></g>
      <rect width={1920} height={1080} filter="url(#grain)" opacity={0.16} style={{ mixBlendMode: "soft-light" }} />
    </svg>
  );
};

/** A drawing on a sheet of card: SVG to texture, with its own cut edge. */
const Card: React.FC<{ art: React.ReactElement; box: [number, number, number, number]; h: number; position: [number, number, number]; rotation?: [number, number, number]; glow?: number }> = ({ art, box, h, position, rotation, glow = 0 }) => {
  const [x, y, w, hh] = box;
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender("card"));
  useEffect(() => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${hh}" width="${w * 3}" height="${hh * 3}"><defs><filter id="cut" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="7"/><feGaussianBlur stdDeviation="1"/><feComponentTransfer><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer><feColorMatrix values="0 0 0 0 1 0 0 0 0 .97 0 0 0 0 .91 0 0 0 1 0" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${renderToStaticMarkup(art)}</g></svg>`;
    const img = new Image();
    img.onload = () => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; setTex(t); requestAnimationFrame(() => continueRender(handle)); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!tex) return null;
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <planeGeometry args={[(h * w) / hh, h]} />
      <meshStandardMaterial map={tex} alphaTest={0.5} roughness={0.95} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={glow} />
      <meshDepthMaterial attach="customDepthMaterial" depthPacking={THREE.RGBADepthPacking} map={tex} alphaTest={0.5} />
    </mesh>
  );
};

const flat: Light = { x: 0.5, y: -0.8, shade: "#5a4a9c", rim: "#ffffff", k: 0.45 };
const Puppets: React.FC = () => {
  const f = useCurrentFrame() - 90;
  const layer = (pts: string, z: number, y: number, color: string, k: number) => ({ pts, z, y, color, k });
  const waves = useMemo(() => [layer("a", -7, -1.0, "#6f78c8", 1), layer("b", -5.6, -1.35, "#5566b8", 2), layer("c", -4.2, -1.75, "#4457a6", 3)], []);
  const hill = useClayMat({ color: "#5fae86", scale: 2, dent: 0.05, tooth: 0.5 });
  const hill2 = useClayMat({ color: "#478f7d", scale: 2, dent: 0.05, tooth: 0.5 });
  const sky = useClayMat({ color: "#4b3f94", scale: 1, dent: 0.05, tooth: 0.4 });
  const star = useClayMat({ color: "#ffe9b0", scale: 2, emissive: "#ffd98a", emissiveIntensity: 0.35 });
  const curve = (amp: number, len: number, ph: number) => { const s = new THREE.Shape(); s.moveTo(-14, -6); for (let i = 0; i <= 140; i++) { const x = -14 + (28 * i) / 140; s.lineTo(x, Math.abs(Math.sin(x * len + ph)) * amp); } s.lineTo(14, -6); return s; };
  const hs = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-12, -6); s.lineTo(-12, 0.2); s.bezierCurveTo(-6, 1.5, 0, 0.9, 4, 0.5); s.bezierCurveTo(8, 0.1, 10, 0.3, 12, 0); s.lineTo(12, -6); return s; }, []);
  const starS = useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.09 : 0.2; const p: [number, number] = [Math.cos(a) * r, Math.sin(a) * r]; if (i) s.lineTo(...p); else s.moveTo(...p); } return s; }, []);
  const ex = { depth: 0.09, bevelEnabled: false };
  return (
    <Stage cam={{ pos: [0.5 - f * 0.004, 1.5, 12], at: [0, 1.35, 0], fov: 34 }} bloom={0.35} ao={2} sat={0.1} vignette={0.45}>
      <hemisphereLight args={["#b9b4ff", "#7a5a9a", 1.5]} />
      <directionalLight position={[5, 8, 9]} color="#fff0cf" intensity={2.7} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={7} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.1, 40]} /></directionalLight>
      <pointLight position={[-3.4, 0.6, 1.6]} color="#ffb45e" intensity={9} distance={6} decay={1.8} />
      <mesh position={[0, 0, -8.6]} material={sky} receiveShadow><planeGeometry args={[40, 24]} /></mesh>
      {Array.from({ length: 20 }, (_, i) => <group key={i} position={[-8 + rnd(i, 1) * 16, 2.3 + rnd(i, 2) * 3.6, -8.2]} rotation={[0, 0, rnd(i, 3)]} scale={0.6 + rnd(i, 4) * 0.7}><mesh material={star} castShadow><extrudeGeometry args={[starS, { depth: 0.05, bevelEnabled: false }]} /></mesh></group>)}
      {waves.map((w) => <PaperWave key={w.k} w={w} shape={curve(0.32, 1.5, w.k)} f={f} />)}
      <mesh position={[0, -1.25, -0.6]} material={hill2} castShadow receiveShadow><extrudeGeometry args={[hs, ex]} /></mesh>
      <mesh position={[1.5, -1.95, 1.0]} material={hill} castShadow receiveShadow><extrudeGeometry args={[hs, ex]} /></mesh>
      <mesh position={[0, -2.75, 2.4]} rotation={[0, Math.PI, 0]} material={hill2} castShadow receiveShadow><extrudeGeometry args={[hs, ex]} /></mesh>
      <Card art={<MoonArt id="mB" phase={0.87} mood={{ look: [-0.5, 0.6] }} />} box={[-115, -115, 230, 230]} h={3.1} position={[2.1, 3.35, -7.2]} rotation={[0, 0, -0.1 + Math.sin(f / 30) * 0.02]} glow={0.45} />
      <Card art={<g transform="translate(0 0)"><House light={flat} /></g>} box={[-220, -330, 440, 410]} h={3.1} position={[-3.75, 0.85, 0.2]} />
      <Card art={<KidArt id="kB" light={flat} wave={0.6} />} box={[-130, -215, 270, 400]} h={2.3} position={[-0.6, 0.0, 1.9]} rotation={[0, 0, Math.sin(f / 12) * 0.02]} />
      <Card art={<DripArt id="dB" light={flat} wave={0.6} mood={{ look: [0.35, -0.8], open: 0.55 }} />} box={[-150, -160, 310, 310]} h={1.75} position={[1.6, -0.35, 2.0]} rotation={[0, 0, Math.sin(f / 9) * 0.05]} />
    </Stage>
  );
};
const PaperWave: React.FC<{ w: { z: number; y: number; color: string; k: number }; shape: THREE.Shape; f: number }> = ({ w, shape, f }) => {
  const m = useClayMat({ color: w.color, scale: 2, dent: 0.05, tooth: 0.5 });
  return <mesh position={[Math.sin(f / 20 + w.k * 2) * 0.25, w.y + 0.9, w.z]} material={m} castShadow receiveShadow><extrudeGeometry args={[shape, { depth: 0.08, bevelEnabled: false }]} /></mesh>;
};

export const MoonLookTest2: React.FC = () => (useCurrentFrame() < 90 ? <AbsoluteFill><Illustrated /></AbsoluteFill> : <AbsoluteFill style={{ background: "#000" }}><Puppets /></AbsoluteFill>);
