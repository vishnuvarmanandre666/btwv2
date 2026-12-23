"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const DEPTH = 60;

const vertex = /* glsl */ `
  uniform float uTravel, uStretch, uTime, uSize;
  attribute float aTail, aSeed;
  varying float vLight;
  void main() {
    vec3 p = position;
    float z = mod(p.z + uTravel, ${DEPTH.toFixed(1)}) - ${DEPTH.toFixed(1)};
    p.z = z - aTail * uStretch;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.7 + aSeed * 1.8);
    float twinkle = 0.75 + 0.25 * sin(uTime * 2.0 + aSeed * 90.0);
    // Fade in from the far end and out just before passing the camera.
    vLight = smoothstep(-${DEPTH.toFixed(1)}, -35.0, z) * smoothstep(-1.0, -7.0, z) * twinkle * (1.0 - aTail);
  }
`;

const pointFragment = /* glsl */ `
  varying float vLight;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(0.82, 0.88, 1.0, a * vLight);
  }
`;

const lineFragment = /* glsl */ `
  varying float vLight;
  void main() { gl_FragColor = vec4(0.65, 0.76, 1.0, vLight * 0.7); }
`;

/**
 * Star field around the camera. It rests until the visitor scrolls, then travels
 * forward, stretching into streaks the faster they go.
 */
export function Universe({ count = 1600 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);
  const motion = useRef({ last: 0, speed: 0 });

  const data = useMemo(() => {
    const stars = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const lines = new Float32Array(count * 6);
    const lineSeeds = new Float32Array(count * 2);
    const tails = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const star = [(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, Math.random() * DEPTH];
      const seed = Math.random();
      stars.set(star, i * 3);
      seeds[i] = seed;
      lines.set([...star, ...star], i * 6);
      lineSeeds.set([seed, seed], i * 2);
      tails[i * 2 + 1] = 1;
    }
    return { stars, seeds, lines, lineSeeds, tails, noTail: new Float32Array(count) };
  }, [count]);

  // Both materials read the same uniform objects.
  const uniforms = useMemo(() => ({ uTravel: { value: 0 }, uStretch: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 } }), []);
  const materials = useMemo(
    () =>
      [pointFragment, lineFragment].map(
        (fragmentShader) =>
          new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }),
      ),
    [uniforms],
  );

  useFrame(({ camera, clock, viewport }, delta) => {
    const m = motion.current;
    const step = Math.min(delta, 0.05);
    const velocity = Math.abs(window.scrollY - m.last) / Math.max(step, 0.001);
    m.last = window.scrollY;
    const target = window.scrollY > 4 ? 1.4 + Math.min(velocity * 0.008, 24) : 0;
    m.speed += (target - m.speed) * (1 - Math.exp(-step * 3));

    uniforms.uTravel.value = (uniforms.uTravel.value + m.speed * step) % DEPTH;
    uniforms.uStretch.value = m.speed * 0.11;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uSize.value = viewport.dpr;
    group.current!.position.copy(camera.position);
  });

  return (
    <group ref={group}>
      <points frustumCulled={false} material={materials[0]} renderOrder={-1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.stars, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
          <bufferAttribute attach="attributes-aTail" args={[data.noTail, 1]} />
        </bufferGeometry>
      </points>
      <lineSegments frustumCulled={false} material={materials[1]} renderOrder={-1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.lines, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[data.lineSeeds, 1]} />
          <bufferAttribute attach="attributes-aTail" args={[data.tails, 1]} />
        </bufferGeometry>
      </lineSegments>
    </group>
  );
}
