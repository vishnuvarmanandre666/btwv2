"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { faceXYZ, FACE_SIZE } from "./shapes";

const vertex = /* glsl */ `
  uniform float uTime, uForm, uScatter, uTalk, uPixel, uSpacing;
  uniform vec2 uLight;
  attribute vec2 aImage;
  attribute vec3 aSeed;
  attribute float aLum;
  varying float vLight;

  void main() {
    vec3 p = position;

    // While speaking, the lower lip and chin drop a little.
    vec2 m = (aImage - vec2(0.497, 0.667)) / vec2(0.085, 0.045);
    float jaw = exp(-dot(m, m)) * smoothstep(0.648, 0.66, aImage.y);
    p.y -= jaw * uTalk * 0.022 * ${FACE_SIZE.toFixed(1)};

    // Formation: each particle spirals in from space and settles into place.
    float t = clamp(uForm * 1.7 - aSeed.x * 0.7, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);
    vec3 origin = (aSeed - 0.5) * vec3(22.0, 15.0, 12.0);
    float swirl = (1.0 - t) * 3.0;
    origin.xy = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * origin.xy;
    p = mix(origin, p, t);

    // Breaking apart again.
    float burst = clamp(uScatter * 1.6 - aSeed.y * 0.6, 0.0, 1.0);
    p += (aSeed - 0.5) * burst * 9.0;

    // The surface never sits completely still.
    p.x += sin(uTime * 1.3 + aSeed.y * 60.0) * 0.004;
    p.y += cos(uTime * 1.1 + aSeed.z * 60.0) * 0.004;

    float key = exp(-dot(aImage - uLight, aImage - uLight) * 7.0);
    float scan = exp(-pow((1.0 - aImage.y - fract(uTime * 0.11) * 1.6 + 0.3) * 45.0, 2.0));
    float spark = step(0.992, aSeed.z) * (0.5 + 0.5 * sin(uTime * 4.0 + aSeed.x * 50.0));
    vLight = aLum * (0.85 + key * 0.45 + scan * 0.8) + spark * 0.5 + (1.0 - t) * 0.35;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float scale = length(modelMatrix[0].xyz);
    gl_PointSize = uSpacing * scale * uPixel / -mv.z * (1.25 + aSeed.z * 0.45);
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  varying float vLight;
  void main() {
    float a = smoothstep(0.5, 0.32, length(gl_PointCoord - 0.5)) * uOpacity;
    if (a < 0.02) discard;
    gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * vLight, a);
  }
`;

/** One particle per lit cell of the image, so the face stays sharp. */
function sample(image: HTMLImageElement, grid: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = grid;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, grid, grid);
  const data = ctx.getImageData(0, 0, grid, grid).data;

  const position: number[] = [];
  const uv: number[] = [];
  const lum: number[] = [];
  const seed: number[] = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const value = data[(y * grid + x) * 4] / 255;
      if (value < 0.045) continue;
      const u = (x + Math.random()) / grid;
      const v = (y + Math.random()) / grid;
      position.push(...faceXYZ(u * 1000, v * 1000));
      uv.push(u, v);
      lum.push(value);
      seed.push(Math.random(), Math.random(), Math.random());
    }
  }
  return {
    position: new Float32Array(position),
    uv: new Float32Array(uv),
    lum: new Float32Array(lum),
    seed: new Float32Array(seed),
  };
}

type Props = { image: HTMLImageElement; grid: number; ref: React.Ref<THREE.ShaderMaterial> };

/** The robot head as a particle formation. Drive it through the material's uniforms. */
export function ParticleHead({ image, grid, ref }: Props) {
  const data = useMemo(() => sample(image, grid), [image, grid]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uForm: { value: 0 },
      uScatter: { value: 0 },
      uTalk: { value: 0 },
      uOpacity: { value: 1 },
      uPixel: { value: 1000 },
      uSpacing: { value: FACE_SIZE / grid },
      uLight: { value: new THREE.Vector2(0.5, 0.35) },
    }),
    [grid],
  );

  // Screen pixels covered by one world unit at a distance of one.
  useFrame(({ gl, camera }) => {
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov);
    uniforms.uPixel.value = gl.domElement.height / (2 * Math.tan(fov / 2));
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.position, 3]} />
        <bufferAttribute attach="attributes-aImage" args={[data.uv, 2]} />
        <bufferAttribute attach="attributes-aLum" args={[data.lum, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[data.seed, 3]} />
      </bufferGeometry>
      <shaderMaterial ref={ref} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
    </points>
  );
}
