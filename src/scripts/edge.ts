// The demo frame gets a light edge of particles while the pointer is over it: points drift along
// the rounded border and gather a little brighter near the pointer.
export function demoEdges(still: boolean) {
  if (still || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-edge]').forEach((el) => {
    const N = 180, R = 20, OUT = 10;
    const u = Float32Array.from({ length: N }, () => Math.random());
    const v = Float32Array.from({ length: N }, () => 0.012 + Math.random() * 0.02);
    const j = Float32Array.from({ length: N }, () => (Math.random() - 0.5) * 7);
    let canvas: HTMLCanvasElement | null = null, ctx: CanvasRenderingContext2D | null = null;
    let on = false, fade = 0, raf = 0, last = 0, px = -1e4, py = -1e4, w = 0, h = 0;

    const perim = (s: number, W: number, H: number): [number, number, number, number] => {
      const sw = W - 2 * R, sh = H - 2 * R, arc = (Math.PI * R) / 2, L = 2 * sw + 2 * sh + 4 * arc;
      let d = s * L;
      const seg = (x: number, y: number, nx: number, ny: number): [number, number, number, number] => [x, y, nx, ny];
      if (d < sw) return seg(R + d, 0, 0, -1); d -= sw;
      if (d < arc) { const a = -Math.PI / 2 + d / R; return seg(W - R + Math.cos(a) * R, R + Math.sin(a) * R, Math.cos(a), Math.sin(a)); } d -= arc;
      if (d < sh) return seg(W, R + d, 1, 0); d -= sh;
      if (d < arc) { const a = d / R; return seg(W - R + Math.cos(a) * R, H - R + Math.sin(a) * R, Math.cos(a), Math.sin(a)); } d -= arc;
      if (d < sw) return seg(W - R - d, H, 0, 1); d -= sw;
      if (d < arc) { const a = Math.PI / 2 + d / R; return seg(R + Math.cos(a) * R, H - R + Math.sin(a) * R, Math.cos(a), Math.sin(a)); } d -= arc;
      if (d < sh) return seg(0, H - R - d, -1, 0); d -= sh;
      const a = Math.PI + d / R; return seg(R + Math.cos(a) * R, R + Math.sin(a) * R, Math.cos(a), Math.sin(a));
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      fade += ((on ? 1 : 0) - fade) * (1 - Math.exp(-dt * 6));
      const dpr = Math.min(devicePixelRatio || 1, 2);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w + OUT * 2, h + OUT * 2);
      const ink = getComputedStyle(el).getPropertyValue('--ink').trim();
      const accent = getComputedStyle(el).getPropertyValue('--accent').trim();
      for (let i = 0; i < N; i++) {
        u[i] = (u[i] + v[i] * dt) % 1;
        const [x, y, nx, ny] = perim(u[i], w, h);
        const X = x + OUT + nx * j[i], Y = y + OUT + ny * j[i];
        const near = Math.exp(-((X - px) ** 2 + (Y - py) ** 2) / 9000);
        ctx!.globalAlpha = fade * (0.18 + near * 0.7);
        ctx!.fillStyle = i % 17 === 0 ? accent : ink;
        ctx!.beginPath();
        ctx!.arc(X - nx * near * 4, Y - ny * near * 4, 1.1 + near * 0.9, 0, Math.PI * 2);
        ctx!.fill();
      }
      if (on || fade > 0.01) raf = requestAnimationFrame(frame);
      else { raf = 0; ctx!.clearRect(0, 0, w + OUT * 2, h + OUT * 2); }
    };

    el.addEventListener('pointerenter', () => {
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'edge-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        el.append(canvas);
        ctx = canvas.getContext('2d');
      }
      w = el.offsetWidth; h = el.offsetHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = (w + OUT * 2) * dpr; canvas.height = (h + OUT * 2) * dpr;
      canvas.style.width = `${w + OUT * 2}px`; canvas.style.height = `${h + OUT * 2}px`;
      on = true;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); px = e.clientX - r.left + OUT; py = e.clientY - r.top + OUT; });
    el.addEventListener('pointerleave', () => { on = false; px = py = -1e4; });
  });
}
