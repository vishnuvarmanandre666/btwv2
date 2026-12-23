"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ParticleHead } from "./ParticleHead";
import { Universe } from "./Universe";
import { buildShapes, faceXYZ, FACE_SIZE } from "./shapes";
import { greet, voice } from "@/lib/speak";
import { readStage } from "@/lib/stage";

const SHAPES = 11;

const pointsVertex = /* glsl */ `
  precision highp sampler2D;
  uniform sampler2D uShapes;
  uniform float uFrom, uTo, uMix, uTime, uIntro, uSize, uRows;
  uniform vec2 uPointer;
  attribute float aIndex;
  attribute vec3 aSeed;
  varying float vLight;

  vec4 shape(float s) {
    int i = int(aIndex);
    int w = textureSize(uShapes, 0).x;
    return texelFetch(uShapes, ivec2(i % w, i / w + int(s) * int(uRows)), 0);
  }

  void main() {
    // Each particle leaves and arrives at its own moment.
    float t = clamp(uMix * 1.5 - aSeed.x * 0.5, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec4 a = shape(uFrom);
    vec4 b = shape(uTo);
    vec3 p = mix(a.xyz, b.xyz, t);

    float burst = sin(t * 3.14159);
    p += (aSeed - 0.5) * burst * 3.2;
    p.x += sin(uTime * 0.7 + aSeed.y * 40.0) * (0.012 + burst * 0.3);
    p.y += cos(uTime * 0.6 + aSeed.z * 40.0) * (0.012 + burst * 0.3);

    // Boot: fly in from deep space.
    float boot = clamp(uIntro * 1.6 - aSeed.y * 0.6, 0.0, 1.0);
    boot = 1.0 - pow(1.0 - boot, 3.0);
    p = mix((aSeed - 0.5) * vec3(24.0, 16.0, 20.0), p, boot);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    // Pointer pushes nearby particles away.
    vec2 d = clip.xy / clip.w - uPointer;
    float push = smoothstep(0.22, 0.0, length(d));
    mv.xy += normalize(d + 0.0001) * push * 0.35;

    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aSeed.z) * (8.0 / -mv.z);
    vLight = mix(a.w, b.w, t) + push * 0.6 + step(0.985, aSeed.x) * (0.5 + 0.5 * sin(uTime * 3.0 + aSeed.y * 30.0));
  }
`;

const pointsFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vLight;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d) * uOpacity;
    gl_FragColor = vec4(vec3(0.86, 0.9, 0.96) * vLight, a);
  }
`;

const smooth = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);

/** Soft radial sprite used for the glowing eyes and the backlight. */
function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(215,232,255,0.5)");
  g.addColorStop(1, "rgba(160,190,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function World({ robot, mark, side }: { robot: HTMLImageElement; mark: HTMLImageElement; side: number }) {
  const viewport = useThree((s) => s.viewport);
  const dpr = useThree((s) => s.viewport.dpr);
  const rig = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const bust = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const points = useRef<THREE.ShaderMaterial>(null);
  const skin = useRef<THREE.ShaderMaterial>(null);
  const state = useRef({ stage: 0, x: 0, dim: 1, intro: 0, px: 0, py: 0 });
  const pointer = useRef({ x: 0, y: 0, moved: false });
  // Screen-space ellipse around the head, refreshed every frame.
  const head = useRef({ x: 0, y: 0, rx: 0, ry: 0, over: false });

  const count = side * side;

  const data = useMemo(() => {
    const texture = new THREE.DataTexture(buildShapes(robot, mark, count), side, side * SHAPES, THREE.RGBAFormat, THREE.FloatType);
    texture.needsUpdate = true;
    const index = new Float32Array(count);
    const seed = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) index[i] = i;
    for (let i = 0; i < count * 3; i++) seed[i] = Math.random();
    return { texture, index, seed, position: new Float32Array(count * 3) };
  }, [robot, mark, count, side]);

  const glow = useMemo(glowTexture, []);

  const pointUniforms = useMemo(
    () => ({
      uShapes: { value: data.texture },
      uRows: { value: side },
      uFrom: { value: 0 },
      uTo: { value: 0 },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uSize: { value: 2 },
      uOpacity: { value: 1 },
      uPointer: { value: new THREE.Vector2(9, 9) },
    }),
    [data, side],
  );

  // The canvas sits behind the page, so listen on the window.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (e.clientY / window.innerHeight) * 2;
      pointer.current.moved = e.pointerType === "mouse";
    };
    const onHead = (e: PointerEvent) => {
      const h = head.current;
      if (!h.rx || document.documentElement.classList.contains("in-intro") || (e.target as Element).closest?.("a, button, summary, header")) return false;
      return ((e.clientX - h.x) / h.rx) ** 2 + ((e.clientY - h.y) / h.ry) ** 2 <= 1;
    };
    const hover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const over = onHead(e);
      if (over && !head.current.over) greet();
      head.current.over = over;
      document.body.classList.toggle("on-robot", over);
    };
    // Browsers only allow sound after a click or tap, and phones have no hover.
    const tap = (e: PointerEvent) => onHead(e) && greet();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointermove", hover, { passive: true });
    window.addEventListener("pointerup", tap);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointermove", hover);
      window.removeEventListener("pointerup", tap);
      window.speechSynthesis?.cancel();
      document.body.classList.remove("on-robot");
    };
  }, []);

  useFrame(({ clock, camera }, delta) => {
    const s = state.current;
    const step = Math.min(delta, 0.05);
    const ease = 1 - Math.exp(-step * 5);
    const target = readStage();
    const narrow = viewport.aspect < 1;
    const time = clock.elapsedTime;

    // `stage` moves between two neighbouring sections; blend their shape, offset and brightness.
    const goal = target.index + target.mix;
    s.stage += (goal - s.stage) * ease;
    if (Math.abs(goal - s.stage) > 2) s.stage = goal - Math.sign(goal - s.stage) * 2;
    const i = Math.max(0, Math.min(target.stops.length - 2, Math.floor(s.stage)));
    const from = target.stops[i];
    const to = target.stops[i + 1] ?? from;
    const mix = from && to ? THREE.MathUtils.clamp(s.stage - i, 0, 1) : 0;
    const x = from ? THREE.MathUtils.lerp(from.x, to.x, mix) : 0;
    const dim = from ? THREE.MathUtils.lerp(from.dim, to.dim, mix) : 1;

    s.x += ((narrow ? 0 : x * viewport.width) - s.x) * ease;
    s.dim += ((narrow && i > 0 ? dim * 0.5 : dim) - s.dim) * ease;
    s.intro = Math.min(1, s.intro + step / 2.6);
    s.px += (pointer.current.x - s.px) * ease;
    s.py += (pointer.current.y - s.py) * ease;

    // How much of the solid robot head is on screen (only on the first stop).
    const solid = 1 - smooth(0.02, 0.55, s.stage);
    const atFace = from?.shape === 0 ? 1 - mix : 0;
    const atLogo = from?.shape === 10 ? 1 : to?.shape === 10 ? mix : 0;

    const g = rig.current!;
    // On phones the head shrinks and rises on the hero so the headline sits below it.
    const hero = 1 - smooth(0, 1, s.stage);
    const lift = narrow ? 0.14 * (1 - hero) : hero * 0.01;
    const shrink = hero * (narrow ? 0.06 : 0.16);
    g.position.x = s.x;
    g.position.y = viewport.height * THREE.MathUtils.lerp(lift, narrow ? 0.2 : 0.23, atLogo);
    // The logo scrolls away with its section, so it never slides over the text.
    if (atLogo && to) {
      const contact = from?.shape === 10 ? from : to;
      const past = Math.max(0, window.scrollY + window.innerHeight / 2 - contact.mid);
      g.position.y += atLogo * (past / window.innerHeight) * viewport.height;
    }
    g.scale.setScalar(Math.min(1, viewport.width / (narrow ? 4.7 : 6)) * (1 - atLogo * 0.42) * (1 - shrink));

    // Face and logo stay readable; the other shapes turn freely.
    const calm = Math.max(atFace, atLogo);
    spin.current!.rotation.y = s.px * THREE.MathUtils.lerp(0.28, 0.55, atFace) + Math.sin(time * 0.35) * THREE.MathUtils.lerp(0.55, 0.02, calm);
    spin.current!.rotation.x = -s.py * THREE.MathUtils.lerp(0.14, 0.28, atFace) + (1 - calm) * 0.12;

    const p = points.current!.uniforms;
    p.uFrom.value = from?.shape ?? 0;
    p.uTo.value = to?.shape ?? 0;
    p.uMix.value = mix;
    p.uTime.value = time;
    p.uIntro.value = s.intro;
    p.uSize.value = (narrow ? 2.1 : 2.4) * dpr;
    p.uOpacity.value = THREE.MathUtils.lerp(s.dim, 0.08, solid);
    if (pointer.current.moved) p.uPointer.value.set(pointer.current.x, pointer.current.y);
    else p.uPointer.value.set(9, 9);

    const f = skin.current!.uniforms;
    f.uTime.value = time;
    f.uForm.value = s.intro;
    f.uScatter.value = 1 - solid;
    f.uOpacity.value = smooth(0, 0.6, solid);
    f.uLight.value.set(0.5 + s.px * 0.35, 0.4 - s.py * 0.3);
    bust.current!.visible = solid > 0.001;

    const awake = smooth(0.7, 1, s.intro) * solid;
    eyes.current!.children.forEach((eye) => {
      const sprite = eye as THREE.Sprite;
      sprite.material.opacity = awake * (0.75 + Math.sin(time * 2.2) * 0.2);
    });
    halo.current!.opacity = 0.11 * s.dim * s.intro;

    const talk = voice.talking ? Math.abs(Math.sin(time * 11) * Math.sin(time * 4.3)) : 0;
    f.uTalk.value += (talk - f.uTalk.value) * 0.4;

    const box = head.current;
    if (solid > 0.7) {
      const centre = new THREE.Vector3(0, 0, 0).applyMatrix4(g.matrixWorld).project(camera);
      const unit = (window.innerHeight / viewport.height) * g.scale.x * FACE_SIZE;
      box.x = ((centre.x + 1) / 2) * window.innerWidth;
      box.y = ((1 - centre.y) / 2) * window.innerHeight;
      box.rx = unit * 0.26;
      box.ry = unit * 0.41;
    } else box.rx = 0;
  });

  return (
    <>
    <Universe count={side > 200 ? 1600 : 800} />
    <group ref={rig}>
      <sprite position={[0, 0.4, -2]} scale={[9, 9, 1]}>
        <spriteMaterial ref={halo} map={glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <group ref={spin}>
        <group ref={bust}>
          <ParticleHead ref={skin} image={robot} grid={side > 200 ? 380 : 260} />
          <group ref={eyes}>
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
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.position, 3]} />
            <bufferAttribute attach="attributes-aIndex" args={[data.index, 1]} />
            <bufferAttribute attach="attributes-aSeed" args={[data.seed, 3]} />
          </bufferGeometry>
          <shaderMaterial
            ref={points}
            uniforms={pointUniforms}
            vertexShader={pointsVertex}
            fragmentShader={pointsFragment}
            transparent
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
    </>
  );
}

export default function Scene({ robot, mark }: { robot: HTMLImageElement; mark: HTMLImageElement }) {
  const small = window.innerWidth < 768;
  return (
    <Canvas dpr={[1, small ? 1.5 : 1.75]} camera={{ position: [0, 0, 8], fov: 40 }} gl={{ alpha: true, powerPreference: "high-performance" }}>
      <World robot={robot} mark={mark} side={small ? 144 : 240} />
    </Canvas>
  );
}
