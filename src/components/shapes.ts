/**
 * Point-cloud targets the particles morph between. Every shape has the same number of
 * points; each point is x, y, z, brightness. The index matches `data-shape` in the page.
 */

import { PlaneGeometry } from "three";

export const FACE_SIZE = 6.2;

type Point = [number, number, number, number];
type Rand = () => number;

function seeded(seed: number): Rand {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const bump = (dx: number, dy: number) => Math.exp(-(dx * dx + dy * dy));

/** Hand-shaped depth map of the robot head, in image coordinates (0..1000). */
export function faceDepth(u: number, v: number): number {
  const head = Math.sqrt(Math.max(0, 1 - ((u - 500) / 262) ** 2 - ((v - 440) / 385) ** 2)) * 1.25;
  const neck = v > 640 ? Math.sqrt(Math.max(0, 1 - ((u - 500) / 230) ** 2)) * 0.45 * clamp((v - 640) / 120) : 0;
  const nose = bump((u - 497) / 34, (v - 525) / 62) * 0.32 + bump((u - 497) / 30, (v - 440) / 90) * 0.1;
  const lips = bump((u - 497) / 70, (v - 655) / 28) * 0.1;
  const chin = bump((u - 500) / 60, (v - 755) / 45) * 0.12;
  const sockets = bump((u - 398) / 55, (v - 437) / 30) + bump((u - 606) / 55, (v - 437) / 30);
  return Math.max(head, neck) + nose + lips + chin - sockets * 0.11;
}

export function faceXYZ(u: number, v: number): [number, number, number] {
  return [(u / 1000 - 0.5) * FACE_SIZE, (0.49 - v / 1000) * FACE_SIZE, faceDepth(u, v) - 0.6];
}

/** The robot head as a relief mesh carrying the source image. */
export function faceGeometry() {
  const plane = new PlaneGeometry(FACE_SIZE, FACE_SIZE, 220, 220);
  const position = plane.attributes.position;
  const uv = plane.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(i, ...faceXYZ(uv.getX(i) * 1000, (1 - uv.getY(i)) * 1000));
  }
  return plane;
}

function pixels(image: HTMLImageElement, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const scale = size / Math.max(image.width, image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
  return ctx.getImageData(0, 0, size, size).data;
}

function face(image: HTMLImageElement, count: number, rand: Rand): Point[] {
  const size = 500;
  const data = pixels(image, size);
  const out: Point[] = [];
  while (out.length < count) {
    const x = rand() * size;
    const y = rand() * size;
    const i = (Math.floor(y) * size + Math.floor(x)) * 4;
    const lum = data[i] / 255;
    // Favour lit edges so the face stays readable as points.
    const next = data[i + 8] ?? data[i];
    const edge = Math.abs(data[i] - next) / 255;
    if (lum < 0.06 || rand() > lum * 0.55 + edge * 3) continue;
    const u = (x / size) * 1000;
    const v = (y / size) * 1000;
    out.push([...faceXYZ(u, v), 0.15 + lum * 0.85]);
  }
  return out;
}

function logo(image: HTMLImageElement, count: number, rand: Rand): Point[] {
  const size = 500;
  const data = pixels(image, size);
  const out: Point[] = [];
  while (out.length < count) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = data[(Math.floor(y) * size + Math.floor(x)) * 4 + 3];
    if (alpha < 128) continue;
    out.push([(x / size - 0.5) * 4.6, (0.5 - y / size) * 4.6, (rand() - 0.5) * 0.25, 0.45 + rand() * 0.55]);
  }
  return out;
}

/** A shape is a weighted list of parts; each part returns one random point on itself. */
type Part = [weight: number, sample: () => Point];

function build(count: number, rand: Rand, parts: Part[]): Point[] {
  const total = parts.reduce((sum, [w]) => sum + w, 0);
  const out: Point[] = [];
  for (let i = 0; i < count; i++) {
    let pick = rand() * total;
    let part = parts[parts.length - 1][1];
    for (const [w, sample] of parts) {
      if ((pick -= w) <= 0) {
        part = sample;
        break;
      }
    }
    out.push(part());
  }
  return out;
}

export function buildShapes(robot: HTMLImageElement, mark: HTMLImageElement, count: number): Float32Array {
  const rand = seeded(7919);
  const j = (s: number) => (rand() - 0.5) * s;
  const TAU = Math.PI * 2;

  const line =
    (a: number[], b: number[], light = 0.8, thick = 0.025): Part[1] =>
    () => {
      const t = rand();
      return [a[0] + (b[0] - a[0]) * t + j(thick), a[1] + (b[1] - a[1]) * t + j(thick), a[2] + (b[2] - a[2]) * t + j(thick), light];
    };

  const rect = (x: number, y: number, w: number, h: number, z: number, light = 0.8, weight = 1): Part[] => {
    const a = [x - w / 2, y - h / 2, z];
    const b = [x + w / 2, y - h / 2, z];
    const c = [x + w / 2, y + h / 2, z];
    const d = [x - w / 2, y + h / 2, z];
    return [
      [w * weight, line(a, b, light)],
      [h * weight, line(b, c, light)],
      [w * weight, line(c, d, light)],
      [h * weight, line(d, a, light)],
    ];
  };

  const fill =
    (x: number, y: number, w: number, h: number, z: number, light = 0.35): Part[1] =>
    () => [x + j(w), y + j(h), z + j(0.04), light];

  const disc =
    (x: number, y: number, z: number, r: number, light = 1): Part[1] =>
    () => {
      const a = rand() * TAU;
      const d = Math.sqrt(rand()) * r;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d, z + j(0.05), light];
    };

  // 1: spiral galaxy
  const galaxy: Part[] = [
    [
      1,
      () => {
        const r = Math.pow(rand(), 0.7) * 4.6;
        const a = r * 1.35 + (Math.floor(rand() * 3) * TAU) / 3 + j(0.7);
        return [Math.cos(a) * r, j(0.5) * (1.4 - r / 4), Math.sin(a) * r, 0.9 - r / 7];
      },
    ],
  ];

  // 2: websites (globe with meridians and an orbit)
  const R = 2.1;
  const sphere = (theta: number, phi: number, light: number): Point => [
    R * Math.sin(phi) * Math.cos(theta),
    R * Math.cos(phi),
    R * Math.sin(phi) * Math.sin(theta),
    light,
  ];
  const globe: Part[] = [
    [4, () => sphere((Math.floor(rand() * 14) * TAU) / 14, rand() * Math.PI, 0.75)],
    [4, () => sphere(rand() * TAU, ((Math.floor(rand() * 9) + 1) * Math.PI) / 10, 0.75)],
    [1.5, () => sphere(rand() * TAU, Math.acos(2 * rand() - 1), 0.3)],
    [
      2,
      () => {
        const a = rand() * TAU;
        return [Math.cos(a) * 2.9 + j(0.04), Math.sin(a) * 0.75 + j(0.04), Math.sin(a) * 1.9, 1];
      },
    ],
  ];

  // 3: mobile apps (handset with an icon grid)
  const phone: Part[] = [
    ...rect(0, 0, 2.3, 4.5, 0.18, 1, 2),
    ...rect(0, 0, 2.3, 4.5, -0.18, 0.45),
    ...rect(0, 0, 2.02, 4.15, 0.2, 0.55),
    [1, fill(0, 1.85, 0.6, 0.14, 0.22, 1)],
    [1.5, fill(0, 1.05, 1.6, 0.75, 0.22, 0.45)],
    ...[0, 1, 2].flatMap((col) =>
      [0, 1, 2].map((row): Part => [0.6, fill((col - 1) * 0.58, 0.05 - row * 0.58, 0.38, 0.38, 0.22, 0.85)]),
    ),
    [0.8, fill(0, -1.75, 1.6, 0.26, 0.22, 1)],
  ];

  // 4: AI automation (meshing gears)
  const gear = (cx: number, cy: number, r: number, teeth: number, turn: number): Part[] => {
    const rim = (): Point => {
      const a = rand() * TAU;
      const tooth = Math.sin((a + turn) * teeth) > 0 ? 1.18 : 1;
      return [cx + Math.cos(a) * r * tooth, cy + Math.sin(a) * r * tooth, (rand() < 0.5 ? 0.22 : -0.22) + j(0.03), 0.9];
    };
    const ring = (radius: number, light: number): Part[1] => () => {
      const a = rand() * TAU;
      return [cx + Math.cos(a) * radius + j(0.03), cy + Math.sin(a) * radius + j(0.03), j(0.44), light];
    };
    return [
      [r * 6, rim],
      [r * 2, ring(r * 0.72, 0.6)],
      [r, ring(r * 0.25, 1)],
      ...[0, 1, 2, 3, 4, 5].map((k): Part => {
        const a = (k / 6) * TAU + turn;
        return [r * 0.35, line([cx + Math.cos(a) * r * 0.25, cy + Math.sin(a) * r * 0.25, 0], [cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, 0], 0.55)];
      }),
    ];
  };
  const gears: Part[] = [...gear(-0.75, -0.45, 1.5, 14, 0), ...gear(1.45, 1.35, 0.95, 9, 0.2)];

  // 5: chatbots (speech bubble)
  const bubble: Part[] = [
    [
      8,
      () => {
        const a = rand() * TAU;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const x = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * 2.4;
        const y = Math.sign(s) * Math.pow(Math.abs(s), 0.55) * 1.65 + 0.35;
        return [x + j(0.03), y + j(0.03), (rand() < 0.5 ? 0.2 : -0.2) + j(0.03), 0.9];
      },
    ],
    [1, line([-1.45, -1.2, 0], [-1.9, -2.3, 0], 1)],
    [1, line([-1.9, -2.3, 0], [-0.4, -1.3, 0], 1)],
    [1, disc(-0.95, 0.35, 0.15, 0.27)],
    [1, disc(0, 0.35, 0.15, 0.27)],
    [1, disc(0.95, 0.35, 0.15, 0.27)],
    [1.5, () => [j(4), 0.35 + j(2.6), -0.2, 0.18]],
  ];

  // 6: CRM (stacked data layers)
  const stack: Part[] = [-1.45, 0, 1.45].flatMap((y): Part[] => {
    const edge = (dy: number, light: number): Part[1] => () => {
      const a = rand() * TAU;
      return [Math.cos(a) * 2 + j(0.025), y + dy + j(0.025), Math.sin(a) * 2 + j(0.025), light];
    };
    return [
      [2, edge(0.4, 1)],
      [2, edge(-0.4, 0.7)],
      [
        1.5,
        () => {
          const a = rand() * TAU;
          return [Math.cos(a) * 2, y + j(0.8), Math.sin(a) * 2, 0.25];
        },
      ],
      [
        1,
        () => {
          const a = rand() * TAU;
          const d = Math.sqrt(rand()) * 2;
          return [Math.cos(a) * d, y + 0.4, Math.sin(a) * d, 0.3];
        },
      ],
    ];
  });

  // 7: marketing (rising bars and a trend line)
  const heights = [0.9, 1.5, 1.25, 2.3, 3.1];
  const trend = [
    [-2.2, -0.45, 0.45],
    [-1.1, 0.25, 0.45],
    [0, 0.05, 0.45],
    [1.1, 1.15, 0.45],
    [2.4, 2.35, 0.45],
  ];
  const chart: Part[] = [
    ...heights.flatMap((h, i): Part[] => {
      const x = (i - 2) * 1.05;
      return [
        ...rect(x, -2 + h / 2, 0.66, h, 0.25, 0.85),
        ...rect(x, -2 + h / 2, 0.66, h, -0.25, 0.35),
        [h * 0.8, fill(x, -2 + h / 2, 0.66, h, 0, 0.25)],
      ];
    }),
    [5, line([-2.7, -2.05, 0], [2.7, -2.05, 0], 0.6)],
    ...trend.slice(1).map((p, i): Part => [2, line(trend[i], p, 1, 0.05)]),
    ...trend.map((p): Part => [0.5, disc(p[0], p[1], p[2], 0.13)]),
    [1, line([2.4, 2.35, 0.45], [1.85, 2.3, 0.45], 1, 0.05)],
    [1, line([2.4, 2.35, 0.45], [2.35, 1.8, 0.45], 1, 0.05)],
  ];

  // 8: social media (connected people)
  const nodes: number[][] = [[0, 0, 0]];
  for (let i = 0; i < 11; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 11);
    const theta = i * 2.39996;
    nodes.push([2.5 * Math.sin(phi) * Math.cos(theta), 2.3 * Math.cos(phi), 2 * Math.sin(phi) * Math.sin(theta)]);
  }
  const network: Part[] = [
    ...nodes.map((n, i): Part => [i ? 1.2 : 3, disc(n[0], n[1], n[2], i ? 0.2 : 0.45)]),
    ...nodes.slice(1).map((n): Part => [1, line(nodes[0], n, 0.45, 0.015)]),
    ...nodes.slice(1).map((n, i): Part => [0.8, line(n, nodes[((i + 3) % 11) + 1], 0.25, 0.015)]),
  ];

  // 9: ring tunnel behind the "why" and "process" sections
  const tunnel: Part[] = [
    [
      1,
      () => {
        const z = -Math.floor(rand() * 16) * 1.1 + 3;
        const a = rand() * TAU;
        return [Math.cos(a) * 3.7 + j(0.05), Math.sin(a) * 3.7 + j(0.05), z, 0.55];
      },
    ],
  ];

  const shapes = [
    face(robot, count, rand),
    ...[galaxy, globe, phone, gears, bubble, stack, chart, network, tunnel].map((parts) => build(count, rand, parts)),
    logo(mark, count, rand),
  ];

  const out = new Float32Array(shapes.length * count * 4);
  shapes.forEach((shape, s) => shape.forEach((point, i) => out.set(point, (s * count + i) * 4)));
  return out;
}
