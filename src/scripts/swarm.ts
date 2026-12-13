// A small 2D particle engine: points on springs that fly to target positions, scatter from the
// pointer and settle back. The hero's 3D object and this engine share one look: round points,
// ink with the logo's orange as the only accent, springy rather than linear motion.
export type Target = { x: number; y: number; c: number };

export class Swarm {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private n = 0;
  private x = new Float32Array(0);
  private y = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private tx = new Float32Array(0);
  private ty = new Float32Array(0);
  private c = new Uint8Array(0);
  private delay = new Float32Array(0);
  private raf = 0;
  private last = 0;
  private age = 0;
  private quiet = 0;
  w = 0;
  h = 0;
  size = 1.6;
  alpha = 0.9;
  stiffness = 70;
  damping = 11;
  colors: string[] = ['#0a0a0a', '#d9481f'];
  pointer = { x: -1e4, y: -1e4, r: 60, at: -1e9 };
  /** Called when every point has settled; return true to keep running. */
  onSettle?: () => boolean | void;

  constructor(host: HTMLElement, className: string) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = className;
    this.canvas.setAttribute('aria-hidden', 'true');
    host.append(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
  }

  resize(w: number, h: number) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** New targets; points start from `from(i)` (or stay where they are) and fly in, staggered. */
  setTargets(t: Target[], from?: (i: number) => [number, number], stagger = 0.35) {
    const n = t.length;
    const keep = this.n === n && !from;
    if (!keep) {
      this.n = n;
      this.x = new Float32Array(n); this.y = new Float32Array(n);
      this.vx = new Float32Array(n); this.vy = new Float32Array(n);
      this.tx = new Float32Array(n); this.ty = new Float32Array(n);
      this.c = new Uint8Array(n); this.delay = new Float32Array(n);
    }
    for (let i = 0; i < n; i++) {
      this.tx[i] = t[i].x; this.ty[i] = t[i].y; this.c[i] = t[i].c;
      if (!keep) {
        const [sx, sy] = from ? from(i) : [t[i].x, t[i].y];
        this.x[i] = sx; this.y[i] = sy;
        this.delay[i] = Math.random() * stagger;
      }
    }
    this.age = 0;
  }

  /** Jump every point to its target and draw once (reduced motion). */
  snap() {
    this.x.set(this.tx); this.y.set(this.ty);
    this.vx.fill(0); this.vy.fill(0);
    this.draw();
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    this.quiet = 0;
    const loop = (now: number) => {
      const dt = Math.min((now - this.last) / 1000, 1 / 30);
      this.last = now;
      const moving = this.step(dt);
      this.draw();
      this.quiet = moving ? 0 : this.quiet + dt;
      if (this.quiet > 0.3 && !(this.onSettle?.() ?? false)) { this.raf = 0; return; }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  private step(dt: number) {
    this.age += dt;
    const { stiffness: k, damping: d } = this;
    const p = this.pointer, near = performance.now() - p.at < 400, r2 = p.r * p.r;
    let energy = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.age < this.delay[i]) continue;
      let ax = (this.tx[i] - this.x[i]) * k - this.vx[i] * d;
      let ay = (this.ty[i] - this.y[i]) * k - this.vy[i] * d;
      if (near) {
        const dx = this.x[i] - p.x, dy = this.y[i] - p.y, q = dx * dx + dy * dy;
        if (q < r2) {
          const f = (1 - q / r2) * 2600 / (Math.sqrt(q) + 6);
          ax += dx * f; ay += dy * f;
        }
      }
      this.vx[i] += ax * dt; this.vy[i] += ay * dt;
      this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt;
      energy += Math.abs(this.vx[i]) + Math.abs(this.vy[i]) + Math.abs(this.tx[i] - this.x[i]);
    }
    return near || energy / Math.max(1, this.n) > 0.05 || this.age < 0.5;
  }

  draw() {
    const { ctx, size } = this;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.globalAlpha = this.alpha;
    for (let k = 0; k < this.colors.length; k++) {
      ctx.fillStyle = this.colors[k];
      ctx.beginPath();
      for (let i = 0; i < this.n; i++) {
        if (this.c[i] !== k) continue;
        ctx.moveTo(this.x[i] + size, this.y[i]);
        ctx.arc(this.x[i], this.y[i], size, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }
}

/** Points sampled from whatever is drawn on a scratch canvas: dark-or-light ink is colour 0, orange is 1. */
export function sampleCanvas(c: HTMLCanvasElement, step: number, max: number): Target[] {
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  const scale = c.width / (parseFloat(c.style.width) || c.width);
  let s = Math.max(1, Math.round(step * scale));
  let out: Target[] = [];
  for (let tries = 0; tries < 6; tries++) {
    out = [];
    for (let y = 0; y < height; y += s)
      for (let x = 0; x < width; x += s) {
        const i = (y * width + x) * 4;
        if (data[i + 3] < 120) continue;
        const orange = data[i] > 150 && data[i + 1] < 120 && data[i] - data[i + 2] > 80;
        out.push({ x: (x + (Math.random() - 0.5) * s * 0.6) / scale, y: (y + (Math.random() - 0.5) * s * 0.6) / scale, c: orange ? 1 : 0 });
      }
    if (out.length <= max) break;
    s += 1;
  }
  return out;
}
