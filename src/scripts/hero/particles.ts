import * as THREE from 'three';
import { SHAPES, sample } from './shapes';

// The particle object. Thousands of points hold one shape at a time (phone, browser, dashboard, AI
// chat) and move to the next on their own: they burst apart, swirl and reassemble. The pointer
// scatters the points near it and they spring back. On scroll the hero object drifts off and
// dissolves. Depth of field and glow are per point, so there is no post-processing pass.
// Light theme: dark points on white with a soft floor shadow. Dark theme: light, additive points.

const ROT: [number, number][] = [[-0.62, 0.16], [-0.42, 0.14], [-0.46, 0.18], [-0.4, 0.12]];
const BOX = { w: 3.9, h: 3.5 }; // the world box every shape fits inside, with the shadow
const HOLD = 1.9; // seconds each shape holds
const MOVE = 1.35; // seconds of each transition

const vertexShader = /* glsl */ `
  attribute vec4 aP0;
  attribute vec4 aP1;
  attribute vec4 aP2;
  attribute vec4 aP3;
  attribute vec4 aRnd;
  uniform float uFrom, uTo, uT, uTime, uSize, uPR, uFocus, uBlur, uShadow, uFloor, uMouseK, uDissolve, uIntro, uDark;
  uniform vec3 uMouse;
  varying float vAlpha;
  varying float vAccent;
  varying float vBlur;
  varying float vTone;

  vec4 pick(float i) {
    if (i < 0.5) return aP0;
    if (i < 1.5) return aP1;
    if (i < 2.5) return aP2;
    return aP3;
  }
  vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

  void main() {
    vec4 a = pick(uFrom);
    vec4 b = pick(uTo);
    float t = clamp((uT - aRnd.x * 0.22) / 0.78, 0.0, 1.0);
    float e = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    vec3 p = mix(a.xyz, b.xyz, e);
    float acc = mix(a.w, b.w, step(0.5, e));
    vec3 dir = normalize(vec3(aRnd.z - 0.5, aRnd.w - 0.5, aRnd.y - 0.5) + 1e-3);

    // the transition: burst outward, swirl around the vertical axis, reassemble
    float burst = sin(3.14159265 * t);
    p += dir * burst * (0.55 + aRnd.y * 0.9);
    p.xz = rot(p.xz, burst * (1.3 + aRnd.x * 0.9));

    // the first assembly, from a loose cloud
    float it = smoothstep(0.0, 1.0, clamp((uIntro - aRnd.y * 0.35) / 0.65, 0.0, 1.0));
    p = mix(dir * (2.6 + aRnd.x * 2.2), p, it);

    // a slight, constant breathing
    p += 0.012 * vec3(sin(uTime * 0.9 + aRnd.z * 40.0), cos(uTime * 0.7 + aRnd.w * 31.0), sin(uTime * 0.8 + aRnd.z * 17.0));

    // the pointer scatters the points near it; uMouseK springs back to rest
    vec2 d = p.xy - uMouse.xy;
    float k = uMouseK * exp(-dot(d, d) / 0.42);
    p.xy += normalize(d + 1e-4) * k * (0.35 + aRnd.y * 0.45);
    p.z += k * (aRnd.w - 0.3) * 0.7;

    // scrolling away: the object drifts off and comes apart into a falling cloud
    float dv = clamp((uDissolve - aRnd.x * 0.35) / 0.65, 0.0, 1.0);
    dv = dv * dv;
    p += dir * dv * (1.6 + aRnd.y * 2.4) + vec3(0.0, -dv * (2.0 + aRnd.z * 3.0), dv * 1.2);

    if (uShadow > 0.5) {
      p.x = p.x * 0.85 + (aRnd.x - 0.5) * 0.9;
      p.z = p.z * 0.6 + (aRnd.w - 0.5) * 1.1;
      p.y = uFloor;
      acc = 0.0;
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float blur = clamp(abs(-mv.z - uFocus) * uBlur, 0.0, 1.0);
    float size = uSize * (0.55 + aRnd.y * 0.75) * (1.0 + blur * 2.2) * (1.0 + burst * 0.35);
    if (uShadow > 0.5) size *= 9.0;
    gl_PointSize = size * uPR / -mv.z;
    gl_Position = projectionMatrix * mv;

    float base = uShadow > 0.5 ? 0.0045 * (1.0 - burst) : mix(0.62, 0.5, uDark);
    vAlpha = base / (1.0 + blur * blur * 6.0) * (1.0 - dv) * mix(0.35, 1.0, it);
    vTone = aRnd.w;
    vAccent = acc;
    vBlur = uShadow > 0.5 ? 1.0 : blur;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk, uMid, uAccent;
  uniform float uDark;
  varying float vAlpha;
  varying float vAccent;
  varying float vBlur;
  varying float vTone;

  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float soft = mix(0.16, 1.0, vBlur);
    float core = 1.0 - smoothstep(0.62 - soft * 0.6, 0.66, r);
    float glow = exp(-r * r * 5.0) * mix(0.18, 0.42, uDark);
    float a = max(core, glow);
    if (a < 0.01) discard;
    vec3 ink = mix(uInk, uMid, vTone * vTone * 0.85);
    gl_FragColor = vec4(mix(ink, uAccent, vAccent), a * vAlpha * (vAccent > 0.5 ? 1.6 : 1.0));
    #include <colorspace_fragment>
  }
`;

export interface ParticlesGL {
  /** Show one shape; with loop on, the object keeps moving through all four from there. */
  show(i: number): void;
  loop(on: boolean): void;
  dissolve(v: number): void;
  start(): void;
  stop(): void;
  fit(): void;
  dispose(): void;
}

export function createParticles(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  host: HTMLElement,
  o: { count: number; maxDpr: number; still: boolean; shape?: number; loop?: boolean; track?: boolean; onShape?: (i: number) => void },
): ParticlesGL | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  let failed = false;
  renderer.debug.onShaderError = () => { failed = true; };
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const group = new THREE.Group();
  scene.add(group);

  const n = o.count;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  SHAPES.forEach((shape, i) => geo.setAttribute(`aP${i}`, new THREE.BufferAttribute(sample(shape(), n), 4)));
  const r = new Float32Array(n * 4);
  for (let i = 0; i < r.length; i++) r[i] = Math.random();
  geo.setAttribute('aRnd', new THREE.BufferAttribute(r, 4));

  const first = o.shape ?? 0;
  const uniforms = {
    uFrom: { value: first },
    uTo: { value: first },
    uT: { value: 1 },
    uTime: { value: 0 },
    uSize: { value: 20 },
    uPR: { value: 1 },
    uFocus: { value: 10 },
    uBlur: { value: 0.5 },
    uShadow: { value: 0 },
    uFloor: { value: -1.78 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uMouseK: { value: 0 },
    uDissolve: { value: 0 },
    uIntro: { value: o.still ? 1 : 0 },
    uDark: { value: 0 },
    uInk: { value: new THREE.Color('#0a0a0a') },
    uMid: { value: new THREE.Color('#4d4d4d') },
    uAccent: { value: new THREE.Color('#d9481f') },
  };
  const common = { vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false };
  const mat = new THREE.ShaderMaterial({ ...common, uniforms });
  const shadowMat = new THREE.ShaderMaterial({ ...common, uniforms: { ...uniforms, uShadow: { value: 1 } } });
  const shadow = new THREE.Points(geo, shadowMat);
  const points = new THREE.Points(geo, mat);
  shadow.frustumCulled = points.frustumCulled = false;
  shadow.renderOrder = -1;
  group.add(shadow, points);

  // ---- theme: dark points on light, light additive points on dark
  const theme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    uniforms.uDark.value = dark ? 1 : 0;
    uniforms.uInk.value.set(dark ? '#f5f5f5' : '#0a0a0a');
    uniforms.uMid.value.set(dark ? '#8c8c8c' : '#4d4d4d');
    mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    mat.needsUpdate = true;
    shadow.visible = !dark;
    if (o.still) frame();
  };
  addEventListener('themechange', theme);

  // ---- framing: the object fills the stage element, wherever the layout puts it
  let W = 0, H = 0, D = 10;
  function frameCamera() {
    const cr = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const sx = sr.left - cr.left + sr.width / 2, sy = sr.top - cr.top + sr.height / 2;
    camera.setViewOffset(W, H, W / 2 - sx, H / 2 - sy, W, H);
    camera.updateProjectionMatrix();
  }
  function fit() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.maxDpr));
    renderer.setSize(W, H, false);
    const sr = stage.getBoundingClientRect();
    const ppu = Math.min(sr.width / BOX.w, sr.height / BOX.h);
    D = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * ppu);
    const el = 0.14;
    camera.position.set(0, Math.sin(el) * D, Math.cos(el) * D);
    camera.lookAt(0, 0, 0);
    camera.aspect = W / H;
    frameCamera();
    uniforms.uPR.value = renderer.getPixelRatio();
    uniforms.uFocus.value = D;
    uniforms.uSize.value = THREE.MathUtils.clamp(ppu * 0.0105, 1.4, 2.3) * D;
    if (o.still) frame();
  }

  // ---- pointer and touch, with a spring on the scatter strength so the points bounce back
  const ndc = new THREE.Vector2(9, 9);
  const tilt = new THREE.Vector2(), tiltTo = new THREE.Vector2();
  let pointerAt = -1e9;
  const point = (x: number, y: number) => {
    const rc = canvas.getBoundingClientRect();
    ndc.set(((x - rc.left) / rc.width) * 2 - 1, -((y - rc.top) / rc.height) * 2 + 1);
    tiltTo.set(THREE.MathUtils.clamp(ndc.x, -1, 1), THREE.MathUtils.clamp(ndc.y, -1, 1));
    pointerAt = performance.now();
  };
  const onPointer = (e: PointerEvent) => { if (e.pointerType === 'mouse') point(e.clientX, e.clientY); };
  const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) point(t.clientX, t.clientY); };
  if (!o.still) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    host.addEventListener('touchstart', onTouch, { passive: true });
    host.addEventListener('touchmove', onTouch, { passive: true });
  }

  // ---- loop
  const timer = new THREE.Timer();
  timer.connect(document);
  const ray = new THREE.Raycaster(), inv = new THREE.Matrix4(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3(), mouseTo = new THREE.Vector3(99, 99, 0);
  let from = first, to = first, phase = MOVE, hold = 0, looping = !!o.loop, announced = first;
  let mk = 0, mv = 0, dissolveTo = 0, intro = o.still ? 1 : 0;
  let ry = ROT[first][0], rx = ROT[first][1];

  function next(i: number) {
    from = to;
    to = ((i % SHAPES.length) + SHAPES.length) % SHAPES.length;
    phase = 0;
    hold = 0;
  }

  function frame() {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05), t = o.still ? 0 : timer.getElapsed();
    const ease = (rate: number) => 1 - Math.exp(-dt * rate);

    // shape sequence
    if (!o.still) {
      intro = Math.min(1, intro + dt / 1.1);
      if (phase < MOVE) {
        phase = Math.min(MOVE, phase + dt);
        if (phase / MOVE > 0.45 && announced !== to) { announced = to; o.onShape?.(to); }
      } else if (looping && intro >= 1) {
        hold += dt;
        if (hold > HOLD) next(to + 1);
      }
    } else {
      phase = MOVE;
    }
    const pt = phase / MOVE;
    const s = pt * pt * (3 - 2 * pt);
    ry += (ROT[from][0] + (ROT[to][0] - ROT[from][0]) * s - ry) * ease(6);
    rx += (ROT[from][1] + (ROT[to][1] - ROT[from][1]) * s - rx) * ease(6);

    tilt.lerp(tiltTo, ease(2.5));
    group.rotation.set(rx - tilt.y * 0.12 + Math.sin(t * 0.4) * 0.015, ry + tilt.x * 0.26 + Math.sin(t * 0.25) * 0.05, 0);
    group.position.y = uniforms.uDissolve.value * 0.6;
    group.updateMatrixWorld();

    // a damped spring toward 1 while the pointer moves, toward 0 when it rests
    const active = performance.now() - pointerAt < 220;
    mv += ((active ? 1 : 0) - mk) * 90 * dt - mv * 9 * dt;
    mk = Math.max(0, mk + mv * dt);
    if (performance.now() - pointerAt < 1500) {
      ray.setFromCamera(ndc, camera);
      inv.copy(group.matrixWorld).invert();
      ray.ray.applyMatrix4(inv);
      if (ray.ray.intersectPlane(plane, hit)) mouseTo.copy(hit);
    }
    uniforms.uMouse.value.lerp(mouseTo, ease(14));
    uniforms.uMouseK.value = mk;
    uniforms.uFrom.value = from;
    uniforms.uTo.value = to;
    uniforms.uT.value = pt;
    uniforms.uTime.value = t;
    uniforms.uIntro.value = intro;
    uniforms.uDissolve.value += (dissolveTo - uniforms.uDissolve.value) * (o.still ? 1 : ease(10));
    if (o.track) frameCamera();
    renderer.render(scene, camera);
    if (failed) { api.dispose(); canvas.remove(); }
  }

  let running = false;
  const api: ParticlesGL = {
    show(i) { if (i !== to) next(i); if (o.still) { from = to = i; frame(); } },
    loop(on) { looping = on; },
    dissolve(v) { dissolveTo = v; if (o.still) frame(); },
    start() { if (running || o.still) return; running = true; renderer.setAnimationLoop(frame); },
    stop() { running = false; renderer.setAnimationLoop(null); },
    fit,
    dispose() {
      api.stop();
      removeEventListener('themechange', theme);
      window.removeEventListener('pointermove', onPointer);
      host.removeEventListener('touchstart', onTouch);
      host.removeEventListener('touchmove', onTouch);
      timer.dispose();
      geo.dispose(); mat.dispose(); shadowMat.dispose();
      renderer.dispose();
    },
  };
  theme();
  fit();
  frame();
  return failed ? null : api;
}
