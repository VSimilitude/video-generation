import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, Bloom, Vignette, ToneMapping, HueSaturation, BrightnessContrast } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { useVideoConfig } from "remotion";

export type CamPose = { pos: [number, number, number]; at: [number, number, number]; fov?: number; roll?: number };

const Cam: React.FC<{ cam: CamPose }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = cam.fov ?? 32;
  c.near = 0.1;
  c.far = 400;
  c.position.set(...cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...cam.at);
  if (cam.roll) c.rotateZ(cam.roll);
  c.updateProjectionMatrix();
  return null;
};

export const Stage: React.FC<
  React.PropsWithChildren<{ cam: CamPose; bloom?: number; ao?: number; sat?: number; vignette?: number }>
> = ({ cam, bloom = 0.5, ao = 1.6, sat = 0.06, vignette = 0.5, children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: false, powerPreference: "high-performance" }} flat>
      <Cam cam={cam} />
      {children}
      <EffectComposer multisampling={8} enableNormalPass={false}>
        <N8AO aoRadius={0.7} distanceFalloff={0.6} intensity={ao} quality="high" />
        <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.3} intensity={bloom} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <HueSaturation saturation={sat} hue={0} />
        <BrightnessContrast brightness={0} contrast={0.06} />
        <Vignette darkness={vignette} offset={0.28} />
      </EffectComposer>
    </ThreeCanvas>
  );
};
