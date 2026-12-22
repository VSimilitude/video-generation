import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Stage } from "../../lib/clay/Stage";
import { Cloudia, Drip, Kid, Moon, Sunny } from "../../lib/clay/characters";
import { useClayMat } from "../../lib/clay/material";

// Look test: frame 0-89 night lawn, 90-179 the lamp and the ball, 180-269 cast.
export const LOOK_TEST_FRAMES = 270;

const Sky: React.FC<{ top: string; bottom: string; stars?: number }> = ({ top, bottom, stars = 0 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) } },
        vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "varying vec3 p; uniform vec3 a,b; void main(){ float t=pow(clamp(p.y*1.5+.08,0.,1.),.6); gl_FragColor=vec4(mix(b,a,t),1.); }",
      }),
    [top, bottom],
  );
  const pts = useMemo(() => {
    const out: [number, number, number, number][] = [];
    for (let i = 0; i < stars; i++) {
      const r = (k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
      const th = r(1) * Math.PI * 2, y = 0.06 + r(2) * 0.9, q = Math.sqrt(1 - y * y);
      out.push([Math.cos(th) * q * 90, y * 90, Math.sin(th) * q * 90, 0.05 + r(3) ** 4 * 0.2]);
    }
    return out;
  }, [stars]);
  return (
    <group>
      <mesh material={mat}><sphereGeometry args={[100, 32, 24]} /></mesh>
      {pts.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 8, 6]} /><meshBasicMaterial color="#ffeec2" toneMapped={false} /></mesh>
      ))}
    </group>
  );
};

const Night: React.FC = () => {
  const f = useCurrentFrame();
  const grass = useClayMat({ color: "#4f8a4a", color2: "#37703f", mix: 0.8, scale: 1.2, dent: 0.5, tooth: 0.5, rough: 0.95 });
  const sea = useClayMat({ color: "#2b5f8c", color2: "#1f4a78", mix: 0.8, scale: 0.5, dent: 0.6, rough: 0.3 });
  const wall = useClayMat({ color: "#e8c79a", scale: 2 });
  const roof = useClayMat({ color: "#a8453d", scale: 2 });
  const rock = useClayMat({ color: "#6d5a5e", color2: "#4d4048", mix: 0.7, scale: 0.6, dent: 0.7 });
  const blades = useMemo(() => {
    const g = new THREE.ConeGeometry(0.035, 0.3, 5);
    g.translate(0, 0.13, 0);
    const m = new THREE.InstancedMesh(g, undefined as unknown as THREE.Material, 5200);
    const o = new THREE.Object3D();
    for (let i = 0; i < 5200; i++) {
      const r = (k: number) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
      const x = (r(1) - 0.5) * 17, z = -5.5 + r(2) * 11;
      const y = 7.99 * 0 + Math.sqrt(Math.max(0, 14 * 14 - x * x - z * z)) - 15;
      o.position.set(x, y, z);
      o.rotation.set((r(3) - 0.5) * 0.7, r(4) * 6, (r(5) - 0.5) * 0.7);
      o.scale.setScalar(0.6 + r(6) * 0.8);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    return m;
  }, []);
  blades.material = grass;
  blades.castShadow = true;
  blades.receiveShadow = true;
  const creep = f * 0.002;
  return (
    <Stage cam={{ pos: [0.6 - creep, 1.35, 10.4 - creep], at: [0, 1.35, 0], fov: 37 }} bloom={0.55}>
      <Sky top="#141a48" bottom="#7a5a9a" stars={260} />
      <hemisphereLight args={["#6f7fd8", "#2a2440", 0.75]} />
      <directionalLight position={[2.6, 7, -5]} color="#cfdcff" intensity={3.2} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5} shadow-bias={-0.0006} shadow-normalBias={0.04}>
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.1, 40]} />
      </directionalLight>
      <pointLight position={[-4.0, 1.2, 1.7]} color="#ffb45e" intensity={16} distance={9} decay={1.8} castShadow shadow-radius={6} shadow-bias={-0.002} />
      {/* the moon, lit by a Sunny who is down-right behind the world */}
      <group position={[1.9, 4.05, -9]}>
        <Moon scale={1.75} rotation={[0.12, -0.12, 0.06]} pose={{ lookX: -0.5, lookY: -0.7, smile: 0.35, browY: 0.15 }} />
        <directionalLight position={[5, 0, 3.5]} intensity={0} />
      </group>
      <pointLight position={[6.4, 3.3, -4.6]} color="#fff0cf" intensity={95} distance={9} decay={1.6} />
      <mesh position={[0, -15, 0]} material={grass} receiveShadow><sphereGeometry args={[14, 160, 120]} /></mesh>
      <primitive object={blades} />
      <mesh position={[0, -3.4, -34]} rotation={[-Math.PI / 2, 0, 0]} material={sea}><planeGeometry args={[160, 66]} /></mesh>
      <group position={[-13, -2.4, -38]}>
        <mesh material={rock}><coneGeometry args={[6.5, 9, 40, 12]} /></mesh>
        <mesh position={[0, 4.4, 0]}><sphereGeometry args={[0.75, 20, 14]} /><meshBasicMaterial color="#ff7a2c" toneMapped={false} /></mesh>
      </group>
      {/* house */}
      <group position={[-4.7, -0.95, -0.2]} rotation={[0, 0.5, 0]}>
        <mesh material={wall} position={[0, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[2.6, 2.5, 2.4, 6, 6, 6]} /></mesh>
        <mesh material={roof} position={[0, 3.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.5, 1.7, 4, 4]} /></mesh>
        <mesh position={[0.35, 1.4, 1.21]}><planeGeometry args={[0.8, 0.8]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} /></mesh>
        {[[0.35, 1.4, 0.07, 0.86], [0.35, 1.4, 0.86, 0.07]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 1.24]} material={roof}><boxGeometry args={[w, h, 0.06]} /></mesh>)}
      </group>
      <Kid position={[-0.95, -0.12, 2.2]} rotation={[0, Math.PI - 0.35, 0]} scale={0.95} headTilt={-0.42} armR={[0.75, 0.75, 0.55]} />
      <Drip position={[1.25, -0.28, 2.5]} rotation={[0, -0.55, 0]} scale={0.62} squash={Math.sin(f / 9) * 0.02} pose={{ lookX: 0.3, lookY: 0.9, open: 0.35, smile: 0.6, browY: 0.4 }} armR={[1.15, 0.1, 0.3]} />
    </Stage>
  );
};

const Lamp: React.FC = () => {
  const f = useCurrentFrame() - 90;
  const a = 1.9 - (f / 90) * 1.5;
  return (
    <Stage cam={{ pos: [0, 0.5, 9.5], at: [0, 0, 0], fov: 34 }} bloom={0.8} ao={0.8}>
      <Sky top="#0b0f2c" bottom="#2a2150" stars={300} />
      <ambientLight color="#5a68b8" intensity={0.55} />
      <directionalLight position={[-9, 0.8, 1.2]} color="#fff0d2" intensity={4.2} />
      <Sunny position={[-4.1, 0.55, 0]} rotation={[0, 0.75, 0]} scale={1.05} spin={f * 0.004} pose={{ lookX: 0.5, open: 0.55, browY: 0.4 }} />
      <Moon position={[Math.sin(a) * 2.6, 0, Math.cos(a) * 1.8]} rotation={[0, -0.25, 0]} scale={1.3} pose={{ lookX: -0.7, lid: 0.12, smile: -0.1, browAsym: 0.8 }} />
    </Stage>
  );
};

const Cast: React.FC = () => {
  const f = useCurrentFrame() - 180;
  const floor = useClayMat({ color: "#c9b6df", color2: "#b7a2d4", mix: 0.7, scale: 0.8, dent: 0.4 });
  return (
    <Stage cam={{ pos: [0, 1.4, 11], at: [0, 0.35, 0], fov: 32 }}>
      <Sky top="#8fd0ee" bottom="#ffe6cf" />
      <hemisphereLight args={["#cfe8ff", "#d8b8c8", 1.1]} />
      <directionalLight position={[-5, 8, 6]} color="#fff0d8" intensity={3} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-normalBias={0.04}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 0.1, 40]} />
      </directionalLight>
      <mesh position={[0, -1.1, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[80, 80]} /></mesh>
      <Drip position={[-3.6, -0.32, 1]} scale={0.8} rotation={[0, 0.25, 0]} squash={Math.sin(f / 9) * 0.02} pose={{ open: 0.5, smile: 0.9, browY: 0.5 }} armL={[-1.1, 0.5, 0.2]} />
      <Cloudia position={[-1.1, 0.75, -0.6]} scale={0.95} rotation={[0, 0.1, 0]} pose={{ lookX: 0.7, smile: 0.25 }} />
      <Moon position={[1.35, 0.35, 0.4]} scale={1.05} rotation={[0, -0.15, 0]} pose={{ lookX: 0.4, lookY: 0.3, smile: -0.2, browAsym: 0.7 }} />
      <Sunny position={[4.0, 0.9, -0.6]} scale={1.05} rotation={[0, -0.25, 0]} pose={{ open: 0.7, browY: 0.5 }} />
    </Stage>
  );
};

export const MoonLookTest: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>{f < 90 ? <Night /> : f < 180 ? <Lamp /> : <Cast />}</AbsoluteFill>;
};
