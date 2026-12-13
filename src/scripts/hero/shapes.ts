// Five pieces of software drawn as point clouds: a phone, a browser window, a dashboard, a server
// stack and an AI chat. Each shape is a weighted list of samplers (edges dense, faces sparse) and
// every shape gets the same number of points, so particle i can travel from one shape to the next.
// The fourth value of each point is 1 for the few accent particles (the logo's orange).

export type Pt = [number, number, number, number];
type Gen = () => Pt;
type Part = [number, Gen];
type V3 = [number, number, number];

const rnd = Math.random;
const J = 0.004;
const jit = () => (rnd() - 0.5) * J * 2;

const accent = (g: Gen): Gen => () => { const p = g(); p[3] = 1; return p; };

// A point on the perimeter of a rounded rectangle centred on 0, at fraction s of its length.
function rrPoint(w: number, h: number, r: number, s: number): [number, number] {
  r = Math.min(r, w / 2, h / 2);
  const sw = w - 2 * r, sh = h - 2 * r, arc = (Math.PI * r) / 2;
  let d = s * (2 * sw + 2 * sh + 4 * arc);
  if (d < sw) return [-sw / 2 + d, h / 2]; d -= sw;
  if (d < arc) { const a = Math.PI / 2 - d / r; return [sw / 2 + r * Math.cos(a), sh / 2 + r * Math.sin(a)]; } d -= arc;
  if (d < sh) return [w / 2, sh / 2 - d]; d -= sh;
  if (d < arc) { const a = -d / r; return [sw / 2 + r * Math.cos(a), -sh / 2 + r * Math.sin(a)]; } d -= arc;
  if (d < sw) return [sw / 2 - d, -h / 2]; d -= sw;
  if (d < arc) { const a = -Math.PI / 2 - d / r; return [-sw / 2 + r * Math.cos(a), -sh / 2 + r * Math.sin(a)]; } d -= arc;
  if (d < sh) return [-w / 2, -sh / 2 + d]; d -= sh;
  const a = Math.PI - d / r; return [-sw / 2 + r * Math.cos(a), sh / 2 + r * Math.sin(a)];
}

/** The outline of a rounded rectangle at depth z; depth > 0 spreads it into a side wall. */
const outline = (cx: number, cy: number, z: number, w: number, h: number, r: number, depth = 0): Gen => () => {
  const [x, y] = rrPoint(w, h, r, rnd());
  return [cx + x + jit(), cy + y + jit(), z + (depth ? (rnd() - 0.5) * depth : 0) + jit(), 0];
};

/** A filled rounded rectangle. */
const fill = (cx: number, cy: number, z: number, w: number, h: number, r = 0): Gen => () => {
  for (;;) {
    const x = (rnd() - 0.5) * w, y = (rnd() - 0.5) * h;
    const dx = Math.max(Math.abs(x) - (w / 2 - r), 0), dy = Math.max(Math.abs(y) - (h / 2 - r), 0);
    if (dx * dx + dy * dy <= r * r) return [cx + x, cy + y, z + jit() * 0.5, 0];
  }
};

const seg = (a: V3, b: V3): Gen => () => {
  const t = rnd();
  return [a[0] + (b[0] - a[0]) * t + jit(), a[1] + (b[1] - a[1]) * t + jit(), a[2] + (b[2] - a[2]) * t, 0];
};

const dot = (cx: number, cy: number, z: number, r: number): Gen => () => {
  const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
  return [cx + Math.cos(a) * d, cy + Math.sin(a) * d, z, 0];
};

const ring = (cx: number, cy: number, z: number, r: number, from = 0, to = Math.PI * 2): Gen => () => {
  const a = from + rnd() * (to - from);
  return [cx + Math.cos(a) * r + jit(), cy + Math.sin(a) * r + jit(), z + jit(), 0];
};

const boxEdges = (cx: number, cy: number, cz: number, w: number, h: number, d: number): Gen => () => {
  const L = w + h + d, r = rnd() * L, s1 = rnd() < 0.5 ? -1 : 1, s2 = rnd() < 0.5 ? -1 : 1, t = rnd() - 0.5;
  const p: V3 = r < w ? [t * w, (s1 * h) / 2, (s2 * d) / 2] : r < w + h ? [(s1 * w) / 2, t * h, (s2 * d) / 2] : [(s1 * w) / 2, (s2 * h) / 2, t * d];
  return [cx + p[0] + jit(), cy + p[1] + jit(), cz + p[2] + jit(), 0];
};

const boxFaces = (cx: number, cy: number, cz: number, w: number, h: number, d: number): Gen => () => {
  const ax = h * d, ay = w * d, az = w * h, r = rnd() * (ax + ay + az), s = rnd() < 0.5 ? -1 : 1, u = rnd() - 0.5, v = rnd() - 0.5;
  const p: V3 = r < ax ? [(s * w) / 2, u * h, v * d] : r < ax + ay ? [u * w, (s * h) / 2, v * d] : [u * w, v * h, (s * d) / 2];
  return [cx + p[0], cy + p[1], cz + p[2], 0];
};

// ---------------------------------------------------------------- the five shapes

function phone(): Part[] {
  const w = 1.5, h = 3.05, r = 0.25, d = 0.17, f = d / 2;
  const parts: Part[] = [
    [16, outline(0, 0, f, w, h, r)],
    [6, outline(0, 0, -f, w, h, r)],
    [5, outline(0, 0, 0, w, h, r, d)],
    [5, outline(0, 0, f + 0.002, w - 0.12, h - 0.12, r - 0.06)],
    [2.5, fill(0, 0, f, w - 0.12, h - 0.12, r - 0.06)],
    [1.4, fill(0, 1.33, f + 0.01, 0.42, 0.12, 0.06)],
    [0.3, accent(dot(0.13, 1.33, f + 0.02, 0.032))],
    [1, seg([-0.3, -1.42, f + 0.01], [0.3, -1.42, f + 0.01])],
    // a notification floating off the glass
    [2.2, outline(0, 1.0, f + 0.38, 1.24, 0.34, 0.1)],
    [0.8, fill(0, 1.0, f + 0.38, 1.24, 0.34, 0.1)],
    // the dock
    [1.2, outline(0, -1.1, f + 0.01, 1.22, 0.34, 0.12)],
  ];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 4; col++) {
      const x = -0.48 + col * 0.32, y = 0.5 - row * 0.36;
      parts.push([0.55, outline(x, y, f + 0.01, 0.22, 0.22, 0.06)], [0.18, fill(x, y, f + 0.01, 0.22, 0.22, 0.06)]);
    }
  for (let col = 0; col < 4; col++) parts.push([0.5, outline(-0.45 + col * 0.3, -1.1, f + 0.02, 0.2, 0.2, 0.06)]);
  return parts;
}

function browser(): Part[] {
  const W = 3.6, H = 2.3, r = 0.12, d = 0.08, f = d / 2;
  const parts: Part[] = [
    [12, outline(0, 0, f, W, H, r)],
    [4, outline(0, 0, -f, W, H, r)],
    [2, outline(0, 0, 0, W, H, r, d)],
    [2.2, fill(0, 0, f, W, H, r)],
    [2.4, seg([-W / 2, H / 2 - 0.26, f], [W / 2, H / 2 - 0.26, f])],
    [0.35, accent(dot(-1.62, 1.02, f + 0.01, 0.045))],
    [0.35, dot(-1.5, 1.02, f + 0.01, 0.045)],
    [0.35, dot(-1.38, 1.02, f + 0.01, 0.045)],
    [1.5, outline(0, 1.02, f + 0.01, 1.3, 0.14, 0.07)],
    // page layers lifted off the window
    [3, outline(-0.62, 0.36, f + 0.22, 2.0, 0.9, 0.06)],
    [1, seg([-1.45, 0.6, f + 0.22], [-0.2, 0.6, f + 0.22])],
    [0.8, seg([-1.45, 0.43, f + 0.22], [-0.5, 0.43, f + 0.22])],
    [0.8, outline(-1.15, 0.12, f + 0.22, 0.55, 0.16, 0.08)],
    [3, outline(1.1, 0.2, f + 0.42, 1.05, 1.3, 0.08)],
    [2.2, fill(1.1, 0.2, f + 0.42, 1.05, 1.3, 0.08)],
  ];
  for (const x of [-1.2, -0.05, 1.1]) {
    parts.push([1.8, outline(x, -0.72, f + 0.12, 1.0, 0.62, 0.06)], [0.4, seg([x - 0.38, -0.6, f + 0.12], [x + 0.2, -0.6, f + 0.12])]);
  }
  return parts;
}

function dashboard(): Part[] {
  const W = 3.6, H = 2.4, r = 0.12, d = 0.08, f = d / 2;
  const parts: Part[] = [
    [9, outline(0, 0, f, W, H, r)],
    [3, outline(0, 0, -f, W, H, r)],
    [2, outline(0, 0, 0, W, H, r, d)],
    [1.4, fill(0, 0, f, W, H, r)],
    [1.4, seg([-1.18, H / 2, f], [-1.18, -H / 2, f])],
  ];
  for (let i = 0; i < 5; i++) parts.push([0.35, seg([-1.62, 0.9 - i * 0.22, f + 0.01], [-1.34 + (i % 2) * 0.06, 0.9 - i * 0.22, f + 0.01])]);
  for (const x of [-0.6, 0.32, 1.24]) {
    parts.push([1.6, outline(x, 0.8, f + 0.2, 0.8, 0.44, 0.06)], [0.4, seg([x - 0.28, 0.74, f + 0.2], [x + 0.02, 0.74, f + 0.2])]);
  }
  // bars standing off the panel
  const hs = [0.45, 0.7, 0.55, 0.95, 0.8, 1.15, 0.6];
  hs.forEach((bh, i) => {
    const x = -0.95 + i * 0.24, gen = boxEdges(x, -1.0 + bh / 2, f + 0.14, 0.15, bh, 0.15);
    parts.push([1.3 * (bh + 0.3), i === 5 ? accent(gen) : gen]);
  });
  parts.push([0.8, seg([-1.06, -1.0, f + 0.06], [0.6, -1.0, f + 0.06])]);
  // a ring chart
  parts.push([2.2, ring(1.3, -0.4, f + 0.3, 0.38)], [1.2, ring(1.3, -0.4, f + 0.3, 0.24, 0.4, 4.6)]);
  return parts;
}

function server(): Part[] {
  const w = 2.5, h = 0.46, d = 1.7, gap = 0.12, f = d / 2;
  const parts: Part[] = [];
  for (let i = 0; i < 4; i++) {
    const y = -1.1 + h / 2 + i * (h + gap);
    parts.push([5, boxEdges(0, y, 0, w, h, d)], [2, boxFaces(0, y, 0, w, h, d)]);
    for (let k = 0; k < 3; k++) parts.push([0.32, outline(-1.0 + k * 0.38, y, f + 0.005, 0.3, 0.22, 0.03)]);
    for (let k = 0; k < 6; k++) parts.push([0.12, seg([0.25 + k * 0.1, y - 0.12, f + 0.005], [0.25 + k * 0.1, y + 0.12, f + 0.005])]);
    parts.push([0.22, accent(dot(1.08, y + 0.06, f + 0.01, 0.03))], [0.14, dot(1.08, y - 0.06, f + 0.01, 0.03)]);
  }
  return parts;
}

function chat(): Part[] {
  const f = 0.15, d = 0.3, cx = -0.25, cy = 0.35;
  const parts: Part[] = [
    [9, outline(cx, cy, f, 2.7, 1.55, 0.42)],
    [3.5, outline(cx, cy, -f, 2.7, 1.55, 0.42)],
    [3, outline(cx, cy, 0, 2.7, 1.55, 0.42, d)],
    [1.8, fill(cx, cy, f, 2.7, 1.55, 0.42)],
    [0.5, seg([-1.2, -0.42, f], [-1.45, -0.82, f])],
    [0.5, seg([-1.45, -0.82, f], [-0.8, -0.42, f])],
    [0.7, dot(-0.75, cy, f + 0.01, 0.1)],
    [0.7, accent(dot(-0.25, cy, f + 0.01, 0.1))],
    [0.7, dot(0.25, cy, f + 0.01, 0.1)],
    // the reply, set back
    [4, outline(0.75, -1.05, -0.45, 1.75, 0.78, 0.3)],
    [1.2, outline(0.75, -1.05, -0.45, 1.75, 0.78, 0.3, 0.16)],
    [0.6, seg([0.1, -0.96, -0.44], [1.3, -0.96, -0.44])],
    [0.5, seg([0.1, -1.14, -0.44], [0.9, -1.14, -0.44])],
  ];
  // a four-point spark for "AI"
  const sx = 1.38, sy = 1.28, sz = f + 0.32, L = 0.26, k = 0.06;
  const tips: V3[] = [[sx, sy + L, sz], [sx + L, sy, sz], [sx, sy - L, sz], [sx - L, sy, sz]];
  const ins: V3[] = [[sx + k, sy + k, sz], [sx + k, sy - k, sz], [sx - k, sy - k, sz], [sx - k, sy + k, sz]];
  for (let i = 0; i < 4; i++) parts.push([0.3, seg(tips[i], ins[i])], [0.3, seg(ins[i], tips[(i + 1) % 4])]);
  return parts;
}

export const SHAPES = [phone, browser, dashboard, server, chat];

/** n points drawn from a shape's parts, sorted so neighbouring indices sit near each other. */
export function sample(parts: Part[], n: number): Float32Array {
  const total = parts.reduce((s, p) => s + p[0], 0);
  const cum: number[] = [];
  let acc = 0;
  for (const p of parts) cum.push((acc += p[0] / total));
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const r = rnd();
    let k = 0;
    while (k < cum.length - 1 && r > cum[k]) k++;
    pts.push(parts[k][1]());
  }
  pts.sort((a, b) => a[1] + a[0] * 0.2 - (b[1] + b[0] * 0.2));
  const out = new Float32Array(n * 4);
  pts.forEach((p, i) => out.set(p, i * 4));
  return out;
}
