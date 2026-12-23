"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ParticleHead } from "./ParticleHead";
import { faceXYZ } from "./shapes";
import { Universe } from "./Universe";

const smooth = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);
const lerp = THREE.MathUtils.lerp;

const uvVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// A mechanical iris drawn in code, so it stays sharp however close the camera gets.
const irisFragment = /* glsl */ `
  uniform float uOpacity, uPupil, uTime;
  varying vec2 vUv;

  float hash(float n) { return fract(sin(n * 91.7) * 4375.5); }
  float ring(float r, float at, float w) { return smoothstep(w, 0.0, abs(r - at)); }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x) / 6.28318 + 0.5;

    float cell = floor(a * 180.0);
    float fibre = pow(hash(cell), 3.0) * (0.5 + 0.5 * sin(r * 18.0 - uTime * 3.0 + hash(cell + 3.0) * 6.28));
    float blades = step(0.08, fract(a * 9.0 - uTime * 0.05 + r * 0.9));
    float light = 0.05 + fibre * 0.75 * blades;
    light += ring(r, uPupil + 0.015, 0.02) * 1.4;
    light += ring(r, 0.66, 0.006) * step(0.4, fract(a * 60.0 + uTime * 0.2));
    light += ring(r, 0.8, 0.012) * 0.7 + ring(r, 0.95, 0.02);
    light += ring(r, 0.88, 0.035) * step(0.55, fract(a * 3.0 - uTime * 0.12)) * 0.6;

    float alpha = smoothstep(1.0, 0.94, r) * smoothstep(uPupil, uPupil + 0.012, r);
    gl_FragColor = vec4(vec3(0.82, 0.9, 1.0) * light, alpha * uOpacity);
  }
`;

const worldVertex = /* glsl */ `
  uniform float uTime, uSize;
  attribute float aPhase;
  varying float vLight;
  void main() {
    vec3 p = position;
    float turn = uTime * 0.08 + p.z * 0.035;
    p.xy = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p.xy;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = -mv.z;
    // Pulses of light travel along the fibres towards the viewer.
    float pulse = pow(fract(p.z * 0.07 - uTime * 0.55 + aPhase), 10.0);
    float base = aPhase > 1.0 ? 0.95 : 0.22; // rings are tagged with a phase above 1
    vLight = (base + pulse * 1.5) * smoothstep(30.0, 6.0, depth) * smoothstep(0.1, 1.4, depth);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * min(30.0 / depth, 14.0);
  }
`;

const lineFragment = /* glsl */ `
  uniform float uShow;
  varying float vLight;
  void main() { gl_FragColor = vec4(vec3(0.72, 0.83, 1.0) * vLight, uShow); }
`;

const dotFragment = /* glsl */ `
  uniform float uShow;
  varying float vLight;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vec3(0.9, 0.95, 1.0) * (vLight + 0.25), a * uShow * step(0.001, vLight));
  }
`;

const END = -54;

/** Fibres, aperture rings and drifting sparks inside the eye. */
function eyeWorld() {
  const lines: number[] = [];
  const linePhase: number[] = [];
  const dots: number[] = [];
  const dotPhase: number[] = [];
  const TAU = Math.PI * 2;
  const segment = (a: number[], b: number[], phase: number) => {
    lines.push(...a, ...b);
    linePhase.push(phase, phase);
  };
  const at = (angle: number, radius: number, z: number) => [Math.cos(angle) * radius, Math.sin(angle) * radius, z];

  // Nerve fibres running the length of the tunnel.
  for (let f = 0; f < 150; f++) {
    const base = Math.random() * TAU;
    const radius = 1.5 + Math.random() * 1.6;
    const wave = 1 + Math.random() * 3;
    const phase = Math.random();
    let previous = at(base, radius, 0);
    for (let z = -0.8; z > END; z -= 0.8) {
      const next = at(base + Math.sin(z * 0.17 * wave + phase * 9) * 0.16, radius + Math.sin(z * 0.3 + wave) * 0.2, z);
      segment(previous, next, phase);
      previous = next;
    }
  }

  // Aperture rings, each with its own gaps and tick marks.
  for (let z = -2.5; z > END + 4; z -= 3.6) {
    const radius = 1.05 + Math.random() * 0.45;
    const gap = Math.random() * TAU;
    const phase = 1 + Math.random();
    for (let i = 0; i < 96; i++) {
      const a = gap + (i / 96) * TAU;
      const b = gap + ((i + 1) / 96) * TAU;
      // Drawn several times over, since WebGL lines are only one pixel wide.
      if (i % 32 < 27) for (const d of [0, 0.012, 0.024, 0.07]) segment(at(a, radius + d, z), at(b, radius + d, z), phase);
      if (i % 4 === 0) segment(at(a, radius + 0.08, z), at(a, radius + (i % 16 ? 0.16 : 0.34), z), phase);
    }
  }

  for (let i = 0; i < 2600; i++) {
    dots.push(...at(Math.random() * TAU, 0.3 + Math.random() * 2.6, Math.random() * END));
    dotPhase.push(Math.random());
  }

  return {
    lines: new Float32Array(lines),
    linePhase: new Float32Array(linePhase),
    dots: new Float32Array(dots),
    dotPhase: new Float32Array(dotPhase),
  };
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.2, "rgba(210,230,255,0.55)");
  g.addColorStop(1, "rgba(150,180,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

type Props = { image: HTMLImageElement; progress: React.RefObject<number> };

function Flight({ image, progress }: Props) {
  const head = useRef<THREE.Group>(null);
  const headMaterial = useRef<THREE.ShaderMaterial>(null);
  const irisMaterial = useRef<THREE.ShaderMaterial>(null);
  const lineMaterial = useRef<THREE.ShaderMaterial>(null);
  const dotMaterial = useRef<THREE.ShaderMaterial>(null);
  const glows = useRef<THREE.Group>(null);
  const core = useRef<THREE.SpriteMaterial>(null);
  const eased = useRef(progress.current);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // The world is arranged so the eye we fly into sits at the origin.
  const eye = useMemo(() => new THREE.Vector3(...faceXYZ(606, 437)), []);
  const world = useMemo(eyeWorld, []);
  const glow = useMemo(glowTexture, []);
  const irisUniforms = useMemo(() => ({ uOpacity: { value: 0 }, uPupil: { value: 0.22 }, uTime: { value: 0 } }), []);
  const lineUniforms = useMemo(() => ({ uTime: { value: 0 }, uSize: { value: 1 }, uShow: { value: 0 } }), []);
  const dotUniforms = useMemo(() => ({ uTime: { value: 0 }, uSize: { value: 1 }, uShow: { value: 0 } }), []);

  useFrame(({ camera, clock, viewport }, delta) => {
    eased.current += (progress.current - eased.current) * (1 - Math.exp(-Math.min(delta, 0.05) * 7));
    const p = eased.current;
    const time = clock.elapsedTime;
    const boot = smooth(1.6, 3, time);

    // 1. Approach the eye. Distance shrinks exponentially so the zoom feels even.
    const far = Math.max(7.4, 3.7 / viewport.aspect);
    const near = 0.48;
    const approach = smooth(0.03, 0.38, p);
    const distance = far * Math.pow(near / far, approach);
    const off = (distance - near) / (far - near);
    // 2. Pass through the pupil and fly down the tunnel.
    const travel = Math.pow(smooth(0.4, 0.95, p), 1.4);
    camera.position.set(-eye.x * off, -eye.y * off, lerp(distance, END + 5, travel));
    camera.rotation.z = travel * 1.1;

    const inside = smooth(0.34, 0.46, p);
    // Look towards the cursor, facing front again before the camera reaches the eye.
    const look = 1 - smooth(0.02, 0.14, p);
    const turn = 1 - Math.exp(-Math.min(delta, 0.05) * 6);
    const rotation = head.current!.rotation;
    rotation.y += (pointer.current.x * 0.55 * look - rotation.y) * turn;
    rotation.x += (-pointer.current.y * 0.28 * look - rotation.x) * turn;

    head.current!.visible = p < 0.48;
    const skin = headMaterial.current!.uniforms;
    skin.uTime.value = time;
    skin.uForm.value = smooth(0.1, 3, time);
    skin.uScatter.value = smooth(0.33, 0.47, p);
    skin.uOpacity.value = 1 - inside;

    const iris = irisMaterial.current!.uniforms;
    iris.uTime.value = time;
    iris.uOpacity.value = smooth(0.14, 0.32, p);
    iris.uPupil.value = lerp(0.2, 1, smooth(0.32, 0.46, p));

    for (const material of [lineMaterial.current!, dotMaterial.current!]) {
      material.uniforms.uTime.value = time;
      material.uniforms.uShow.value = inside;
      material.uniforms.uSize.value = viewport.dpr;
    }

    glows.current!.children.forEach((child) => {
      (child as THREE.Sprite).material.opacity = boot * (1 - smooth(0.06, 0.24, p)) * (0.8 + Math.sin(time * 2.2) * 0.2);
    });
    core.current!.opacity = smooth(0.46, 0.7, p);
  });

  return (
    <>
      <Universe count={window.innerWidth < 768 ? 900 : 2000} />
      <group position={[-eye.x, -eye.y, -eye.z - 0.1]}>
        <group ref={head}>
          <ParticleHead ref={headMaterial} image={image} grid={window.innerWidth < 768 ? 300 : 420} />
          <group ref={glows}>
            {[398, 606].map((u) => {
              const [x, y, z] = faceXYZ(u, 437);
              return (
                <sprite key={u} renderOrder={1} position={[x, y, z + 0.12]} scale={[0.95, 0.95, 1]}>
                  <spriteMaterial map={glow} transparent opacity={0} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
                </sprite>
              );
            })}
          </group>
        </group>
      </group>

      <mesh renderOrder={2}>
        <planeGeometry args={[0.42, 0.42]} />
        <shaderMaterial ref={irisMaterial} uniforms={irisUniforms} vertexShader={uvVertex} fragmentShader={irisFragment} transparent depthTest={false} depthWrite={false} />
      </mesh>

      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[world.lines, 3]} />
          <bufferAttribute attach="attributes-aPhase" args={[world.linePhase, 1]} />
        </bufferGeometry>
        <shaderMaterial ref={lineMaterial} uniforms={lineUniforms} vertexShader={worldVertex} fragmentShader={lineFragment} transparent depthTest={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>

      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[world.dots, 3]} />
          <bufferAttribute attach="attributes-aPhase" args={[world.dotPhase, 1]} />
        </bufferGeometry>
        <shaderMaterial ref={dotMaterial} uniforms={dotUniforms} vertexShader={worldVertex} fragmentShader={dotFragment} transparent depthTest={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>

      <sprite position={[0, 0, END]} scale={[7, 7, 1]}>
        <spriteMaterial ref={core} map={glow} transparent opacity={0} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </>
  );
}

export default function OpeningScene({ image, progress, active }: Props & { active: boolean }) {
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} camera={{ fov: 55, near: 0.02, far: 100, position: [0, 0, 8] }} gl={{ powerPreference: "high-performance" }}>
      <Flight image={image} progress={progress} />
    </Canvas>
  );
}
