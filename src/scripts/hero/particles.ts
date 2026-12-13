import * as THREE from 'three';
import { SHAPES, sample } from './shapes';

// The hero object: thousands of points that hold one shape at a time and flow into the next as the
// visitor scrolls (uMorph runs 0..4 across phone, browser, dashboard, server stack, chat). Depth of
// field is per point (points away from the focus grow larger and fainter); the soft shadow is the same
// cloud flattened onto the floor and drawn large and faint. No post-processing pass: it stays light.

const ROT: [number, number][] = [[-0.62, 0.16], [-0.42, 0.14], [-0.46, 0.18], [-0.7, 0.28], [-0.4, 0.12]];
const BOX = { w: 3.9, h: 3.5 }; // the world box every shape fits inside, with the shadow

const vertexShader = /* glsl */ `
  attribute vec4 aP0;
  attribute vec4 aP1;
  attribute vec4 aP2;
  attribute vec4 aP3;
  attribute vec4 aP4;
  attribute vec4 aRnd;
  uniform float uMorph, uTime, uSize, uPR, uFocus, uBlur, uShadow, uFloor, uMouseK;
  uniform vec3 uMouse;
  varying float vAlpha;
  varying float vAccent;
  varying float vBlur;
  varying float vTone;

  vec4 pick(float i) {
    if (i < 0.5) return aP0;
    if (i < 1.5) return aP1;
    if (i < 2.5) return aP2;
    if (i < 3.5) return aP3;
    return aP4;
  }

  void main() {
    float m = clamp(uMorph, 0.0, 4.0);
    float i = min(floor(m), 3.0);
    float t = clamp((m - i - aRnd.x * 0.35) / 0.65, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec4 a = pick(i);
    vec4 b = pick(i + 1.0);
    vec3 p = mix(a.xyz, b.xyz, t);
    float acc = mix(a.w, b.w, step(0.5, t));

    // in transit the points loosen into a soft swirl, then settle
    float arc = sin(3.14159265 * t);
    vec3 n = vec3(
      sin(aRnd.z * 6.283 + uTime * 0.6 + p.y * 1.7),
      cos(aRnd.z * 5.1 + uTime * 0.5 + p.x * 1.3),
      sin(aRnd.z * 3.7 + p.x + p.y)
    );
    p += n * arc * 0.32;
    p.z += arc * 0.5 * (aRnd.y - 0.5);

    // a slight, constant breathing
    p += 0.01 * vec3(sin(uTime * 0.9 + aRnd.z * 40.0), cos(uTime * 0.7 + aRnd.w * 31.0), sin(uTime * 0.8 + aRnd.z * 17.0));

    // the pointer parts the points around it
    vec2 d = p.xy - uMouse.xy;
    float l = length(d);
    float k = uMouseK * (1.0 - smoothstep(0.0, 0.7, l));
    p.xy += normalize(d + 1e-4) * k * 0.28;
    p.z += k * 0.22;

    if (uShadow > 0.5) {
      // flattened, spread and pulled into a soft pool under the object
      p.x = p.x * 0.85 + (aRnd.x - 0.5) * 0.9;
      p.z = p.z * 0.6 + (aRnd.w - 0.5) * 1.1;
      p.y = uFloor;
      acc = 0.0;
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float blur = clamp(abs(-mv.z - uFocus) * uBlur, 0.0, 1.0);
    float size = uSize * (0.55 + aRnd.y * 0.75) * (1.0 + blur * 2.4);
    if (uShadow > 0.5) size *= 9.0;
    gl_PointSize = size * uPR / -mv.z;
    gl_Position = projectionMatrix * mv;

    vAlpha = (uShadow > 0.5 ? 0.0045 : 0.62) / (1.0 + blur * blur * 6.0);
    vTone = aRnd.w;
    vAccent = acc;
    vBlur = uShadow > 0.5 ? 1.0 : blur;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk, uAccent;
  varying float vAlpha;
  varying float vAccent;
  varying float vBlur;
  varying float vTone;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    float soft = mix(0.08, 0.5, vBlur);
    float a = 1.0 - smoothstep(0.5 - soft, 0.5, r);
    if (a < 0.01) discard;
    vec3 ink = mix(uInk, vec3(0.32), vTone * vTone * 0.8); // a range of greys gives the cloud depth
    gl_FragColor = vec4(mix(ink, uAccent, vAccent), a * vAlpha * (vAccent > 0.5 ? 1.5 : 1.0));
    #include <colorspace_fragment>
  }
`;

export interface HeroGL {
  setTarget(m: number): void;
  start(): void;
  stop(): void;
  fit(): void;
  dispose(): void;
}

export function createHero(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  host: HTMLElement,
  o: { count: number; maxDpr: number; still: boolean; onShape?: (i: number) => void },
): HeroGL | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  let failed = false;
  renderer.debug.onShaderError = () => { failed = true; };
  renderer.setClearColor(0xffffff, 0);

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

  const uniforms = {
    uMorph: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 20 },
    uPR: { value: 1 },
    uFocus: { value: 10 },
    uBlur: { value: 0.55 },
    uShadow: { value: 0 },
    uFloor: { value: -1.78 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uMouseK: { value: 0 },
    uInk: { value: new THREE.Color('#0a0a0a') },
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

  // ---- framing: the object fills the stage element, wherever the layout puts it
  function fit() {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.maxDpr));
    renderer.setSize(W, H, false);
    const cr = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const sx = sr.left - cr.left + sr.width / 2, sy = sr.top - cr.top + sr.height / 2;
    const ppu = Math.min(sr.width / BOX.w, sr.height / BOX.h);
    const D = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * ppu);
    const el = 0.14;
    camera.position.set(0, Math.sin(el) * D, Math.cos(el) * D);
    camera.lookAt(0, 0, 0);
    camera.aspect = W / H;
    camera.setViewOffset(W, H, W / 2 - sx, H / 2 - sy, W, H);
    camera.updateProjectionMatrix();
    uniforms.uPR.value = renderer.getPixelRatio();
    uniforms.uFocus.value = D;
    uniforms.uSize.value = THREE.MathUtils.clamp(ppu * 0.0095, 1.3, 2.0) * D;
    if (o.still) frame();
  }

  // ---- pointer and touch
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
  let target = 0, cur = 0, mk = 0, lastShape = 0;

  function frame() {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05), t = o.still ? 0 : timer.getElapsed();
    const ease = (rate: number) => 1 - Math.exp(-dt * rate);

    cur += (target - cur) * (o.still ? 1 : ease(5));
    const i = Math.round(cur);
    if (Math.abs(cur - i) < 0.12 && i !== lastShape) { lastShape = i; o.onShape?.(i); }

    const i0 = Math.min(Math.floor(cur), 3), f = cur - i0, s = f * f * (3 - 2 * f);
    const ry = ROT[i0][0] + (ROT[i0 + 1][0] - ROT[i0][0]) * s;
    const rx = ROT[i0][1] + (ROT[i0 + 1][1] - ROT[i0][1]) * s;
    tilt.lerp(tiltTo, ease(2.5));
    group.rotation.set(rx - tilt.y * 0.12 + Math.sin(t * 0.4) * 0.015, ry + tilt.x * 0.26 + Math.sin(t * 0.25) * 0.05, 0);
    group.updateMatrixWorld();

    const active = performance.now() - pointerAt < 1600;
    mk += ((active ? 1 : 0) - mk) * ease(active ? 4 : 1.5);
    if (active) {
      ray.setFromCamera(ndc, camera);
      inv.copy(group.matrixWorld).invert();
      ray.ray.applyMatrix4(inv);
      if (ray.ray.intersectPlane(plane, hit)) mouseTo.copy(hit);
    }
    uniforms.uMouse.value.lerp(mouseTo, ease(9));
    uniforms.uMouseK.value = mk;
    uniforms.uMorph.value = cur;
    uniforms.uTime.value = t;
    renderer.render(scene, camera);
    if (failed) { api.dispose(); canvas.remove(); }
  }

  let running = false;
  const api: HeroGL = {
    setTarget(m) { target = m; if (o.still) frame(); },
    start() { if (running || o.still) return; running = true; renderer.setAnimationLoop(frame); },
    stop() { running = false; renderer.setAnimationLoop(null); },
    fit,
    dispose() {
      api.stop();
      window.removeEventListener('pointermove', onPointer);
      host.removeEventListener('touchstart', onTouch);
      host.removeEventListener('touchmove', onTouch);
      timer.dispose();
      geo.dispose(); mat.dispose(); shadowMat.dispose();
      renderer.dispose();
    },
  };
  fit();
  frame();
  return failed ? null : api;
}
