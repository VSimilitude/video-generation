import * as THREE from "three";

// One material for the whole hand-made world: matte modelling clay with thumb
// dents and a fine tooth, computed in object space so nothing needs UVs or
// textures. Pure function of position: no time, no randomness, so any frame
// renders the same on any machine.

export const NOISE = /* glsl */ `
float cHash(vec3 p){ p = fract(p*0.3183099+vec3(.1,.2,.3)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float cNoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
 return mix(mix(mix(cHash(i),cHash(i+vec3(1,0,0)),f.x),mix(cHash(i+vec3(0,1,0)),cHash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(cHash(i+vec3(0,0,1)),cHash(i+vec3(1,0,1)),f.x),mix(cHash(i+vec3(0,1,1)),cHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float cFbm(vec3 p){ return 0.55*cNoise(p)+0.3*cNoise(p*2.1+7.3)+0.15*cNoise(p*4.3+3.1); }
`;

export type ClayOpts = {
  color: THREE.ColorRepresentation;
  /** Second colour, mixed in by large soft blotches (kneaded clay). */
  color2?: THREE.ColorRepresentation;
  mix?: number;
  /** Noise cells per unit of object space. */
  scale?: number;
  /** Depth of the thumb dents and of the fine tooth. */
  dent?: number;
  tooth?: number;
  rough?: number;
  /** Soft light bleeding round the edge: 0 for the moon, whose dark side must be dark. */
  rim?: number;
  rimColor?: THREE.ColorRepresentation;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  sheen?: number;
  /** Glows by itself (Sunny): shaded by his own form, hardly touched by lamps. */
  selfLit?: number;
  side?: THREE.Side;
  transparent?: boolean;
  opacity?: number;
};

export function clay(o: ClayOpts): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    color: o.color,
    roughness: o.rough ?? 0.72,
    metalness: 0,
    sheen: o.sheen ?? 0.35,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(o.color).lerp(new THREE.Color("#ffffff"), 0.35),
    emissive: o.emissive ?? "#000000",
    emissiveIntensity: o.emissiveIntensity ?? 1,
    side: o.side ?? THREE.FrontSide,
    transparent: o.transparent ?? false,
    opacity: o.opacity ?? 1,
  });
  const u = {
    uC2: { value: new THREE.Color(o.color2 ?? o.color) },
    uMix: { value: o.color2 ? (o.mix ?? 0.6) : 0 },
    uS: { value: o.scale ?? 3 },
    uDent: { value: o.dent ?? 0.22 },
    uTooth: { value: o.tooth ?? 0.1 },
    uRim: { value: o.rim ?? 0.12 },
    uSelf: { value: o.selfLit ?? 0 },
    uRimC: { value: new THREE.Color(o.rimColor ?? "#ffe6c8") },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec3 vON;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position; vON = normal;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vOP; varying vec3 vON; uniform mat3 normalMatrix;
uniform vec3 uC2; uniform float uMix,uS,uDent,uTooth,uRim,uSelf; uniform vec3 uRimC;
${NOISE}
float cH(vec3 p){ return uDent*cFbm(p*uS) + uTooth*0.05*cNoise(p*uS*11.0) + uTooth*0.012*cNoise(p*uS*37.0); }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float blot = smoothstep(0.35,0.7,cFbm(vOP*uS*0.55+11.0));
diffuseColor.rgb = mix(diffuseColor.rgb, uC2, blot*uMix);
diffuseColor.rgb *= 0.95 + 0.1*cNoise(vOP*uS*6.0);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
{ float e = 0.012/uS; float h0=cH(vOP);
  vec3 g = vec3(cH(vOP+vec3(e,0,0))-h0, cH(vOP+vec3(0,e,0))-h0, cH(vOP+vec3(0,0,e))-h0)/e/uS;
  vec3 on = normalize(vON); g -= on*dot(g,on);
  normal = normalize(normal - normalMatrix*g*float(faceDirection)); }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
{ float fr = pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.0);
  totalEmissiveRadiance += uRimC*diffuseColor.rgb*fr*uRim;
  if (uSelf>0.0) { float nv = clamp(dot(normalize(vViewPosition),normal),0.0,1.0);
    totalEmissiveRadiance += diffuseColor.rgb*uSelf*(0.5+0.6*nv); diffuseColor.rgb *= 0.12; } }`,
      );
  };
  m.customProgramCacheKey = () => "clay-v2";
  return m;
}

const cache = new Map<string, THREE.MeshPhysicalMaterial>();
/** Same options, same material object: call it freely in render. */
export function useClayMat(o: ClayOpts): THREE.MeshPhysicalMaterial {
  const k = JSON.stringify(o);
  let m = cache.get(k);
  if (!m) cache.set(k, (m = clay(o)));
  return m;
}
