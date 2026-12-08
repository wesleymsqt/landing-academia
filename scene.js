/* =========================================================
   Fênix Academia · cena 3D procedural
   Um monte de cinzas com brasas que, no scroll, sobe em espiral
   e se acende numa fênix de partículas (a mesma silhueta do logo).
   Tudo em geometria e shader, sem GLB.
   ========================================================= */
import * as THREE from 'three';

/* silhueta da fênix: os mesmos caminhos do logo (viewBox 0 0 120 120)
   0–9 asas, 10–12 cauda, 13 corpo, 14 cabeça, 15–17 crista */
const MARK = [
  'M59.23 47.33C51.89 29.46 34.42 21.19 26.00 4.00C30.38 20.53 33.41 37.90 50.77 52.67Z',
  'M69.23 52.67C85.87 40.66 87.27 22.26 94.00 4.00C85.39 17.86 68.82 26.70 60.77 47.33Z',
  'M56.68 50.92C44.72 35.32 24.76 32.72 12.00 18.00C20.46 33.36 27.86 49.88 49.32 59.08Z',
  'M70.68 59.08C90.75 52.47 96.72 34.35 108.00 18.00C95.86 29.27 76.66 32.73 63.32 50.92Z',
  'M54.16 56.49C38.82 45.40 19.94 47.84 4.00 38.00C16.22 49.46 27.71 62.42 49.84 65.51Z',
  'M70.16 65.51C90.26 64.34 100.92 49.64 116.00 38.00C101.62 44.95 83.21 43.48 65.84 56.49Z',
  'M52.90 62.59C38.22 55.91 23.20 62.12 8.00 58.00C20.43 64.49 32.34 73.45 51.10 71.41Z',
  'M68.90 71.41C85.56 74.43 97.16 63.88 112.00 58.00C98.67 60.08 83.87 54.93 67.10 62.59Z',
  'M53.78 68.51C42.38 66.00 33.21 73.50 22.00 74.00C31.76 75.91 41.68 80.52 54.22 75.49Z',
  'M65.78 75.49C76.70 80.68 86.70 74.89 98.00 74.00C88.46 72.42 79.23 65.85 66.22 68.51Z',
  'M56.01 80.21C51.36 93.79 59.17 104.81 62.00 118.00C62.26 106.55 68.62 94.79 63.99 79.79Z',
  'M55.25 78.80C46.05 88.11 46.56 99.78 44.00 112.00C48.04 102.33 57.40 94.99 60.75 81.20Z',
  'M59.28 81.27C62.39 92.60 72.24 98.97 76.00 110.00C74.60 99.69 74.03 89.00 64.72 78.73Z',
  'M60 40C65.5 46 66 58 64.5 68C63.3 76 61.6 81 60 86C58.4 81 56.7 76 55.5 68C54 58 54.5 46 60 40Z',
  'M56.5 44C55.5 36 56.5 28 60.5 24C63 21.6 66.5 21.2 69 23L80 27.5L69.5 29.6C67.6 31 66 33.5 64.8 37.5C63.8 41 62.8 44 62.2 47Z',
  'M62.94 23.06C59.29 13.41 50.24 11.06 42.00 6.00C47.75 11.65 49.83 20.97 59.06 26.94Z',
  'M65.07 22.11C64.82 13.52 58.45 8.79 54.00 2.00C56.42 8.42 55.44 16.30 60.93 23.89Z',
  'M60.35 25.92C54.75 20.15 47.39 21.43 40.00 20.00C45.76 22.62 50.07 28.76 58.65 30.08Z',
];
const PART = (i) => (i < 10 ? 0 : i < 13 ? 1 : 2);
const S = 2.15; // meia altura da ave em unidades do mundo

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };

// pseudoaleatório com semente: a ave sai igual em todo carregamento
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* amostra pontos dentro de cada caminho num canvas 2D */
function samplePhoenix(count, rand) {
  const R = 360;
  const c = document.createElement('canvas');
  c.width = c.height = R;
  const g = c.getContext('2d', { willReadFrequently: true });
  const k = R / 120;
  const pools = MARK.map((d) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, R, R);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fill(new Path2D(d));
    const data = g.getImageData(0, 0, R, R).data;
    const px = [];
    const edge = [];
    const A = (x, y) => (x < 0 || y < 0 || x >= R || y >= R ? 0 : data[(y * R + x) * 4 + 3]);
    for (let y = 0; y < R; y++) {
      for (let x = 0; x < R; x++) {
        if (A(x, y) <= 128) continue;
        px.push(y * R + x);
        if (A(x - 1, y) <= 128 || A(x + 1, y) <= 128 || A(x, y - 1) <= 128 || A(x, y + 1) <= 128) edge.push(y * R + x);
      }
    }
    px.edge = edge;
    return px;
  });
  const total = pools.reduce((a, p) => a + p.length, 0);
  const out = [];
  pools.forEach((px, pi) => {
    // corpo, cabeça e crista ganham densidade extra: é onde o olho para
    const weight = PART(pi) === 2 ? 1.9 : PART(pi) === 1 ? 1.1 : 1;
    const n = Math.round((px.length / total) * count * weight);
    for (let j = 0; j < n; j++) {
      // 40% no contorno: é o que desenha a silhueta
      const src = rand() < 0.4 && px.edge.length ? px.edge : px;
      const p = src[Math.floor(rand() * src.length)];
      const x = ((p % R) + rand()) / k;
      const y = (Math.floor(p / R) + rand()) / k;
      out.push({ x, y, part: PART(pi) });
    }
  });
  // ajusta para o número exato
  while (out.length > count) out.splice(Math.floor(rand() * out.length), 1);
  while (out.length < count) out.push(out[Math.floor(rand() * out.length)]);
  return out;
}

const vertex = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uFlap;
  uniform float uSize;
  uniform float uPR;
  attribute vec3 aAsh;
  attribute vec3 aTarget;
  attribute vec4 aRand; // semente, atraso, tamanho, parte (0 asa, 1 cauda, 2 corpo)
  varying vec3 vColor;
  varying float vAlpha;

  vec3 fireColor(float h) {
    vec3 c = mix(vec3(0.78, 0.06, 0.04), vec3(1.0, 0.36, 0.06), smoothstep(0.0, 0.45, h));
    return mix(c, vec3(1.0, 0.80, 0.34), smoothstep(0.5, 1.0, h));
  }

  void main() {
    float seed = aRand.x;
    float form = smoothstep(0.06 + aRand.y * 0.34, 0.40 + aRand.y * 0.30, uProgress);
    float e = form * form * (3.0 - 2.0 * form);

    // alvo: a fênix, com bater de asas e chama tremulando
    vec3 t = aTarget;
    float ax = abs(t.x);
    float isWing = 1.0 - step(0.5, aRand.w);
    float wave = sin(uTime * 2.3 - ax * 1.1);
    float flap = wave * uFlap * isWing * pow(ax / ${S.toFixed(2)}, 1.25);
    t.y += flap * 0.45;
    t.z -= abs(flap) * 0.3;
    float shimmer = sin(t.y * 3.3 + uTime * 3.2 + seed * 6.283) * 0.5 + sin(t.x * 4.1 - uTime * 2.1) * 0.5;
    t += vec3(shimmer * 0.012, 0.0, shimmer * 0.03);

    // faíscas: parte das partículas lambe para cima e renasce
    float spark = step(0.86, seed);
    float life = fract(uTime * (0.28 + aRand.z * 0.35) + seed * 7.0);
    t.y += spark * life * 1.1;
    t.x += spark * sin(life * 6.0 + seed * 20.0) * 0.12 * life;

    // cinza parada, com um respiro mínimo
    vec3 a = aAsh;
    a.y += sin(uTime * 0.7 + seed * 30.0) * 0.008;

    // trajeto: espiral que sobe
    vec3 p = mix(a, t, e);
    float mid = sin(e * 3.14159);
    float ang = mid * (1.6 + seed * 2.2) * (seed > 0.5 ? 1.0 : -1.0);
    float c = cos(ang), s = sin(ang);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += mid * (0.5 + aRand.z * 0.9);
    p += vec3(sin(uTime * 1.7 + seed * 40.0), cos(uTime * 1.3 + aRand.y * 40.0), sin(uTime * 1.1 + aRand.z * 40.0)) * mid * 0.16;

    // cor: cinza → brasa → fogo pela altura na ave
    float h = clamp((aTarget.y + ${S.toFixed(2)}) / ${(2 * S).toFixed(2)}, 0.0, 1.0);
    vec3 fire = fireColor(h) * (0.85 + 0.55 * (1.0 - smoothstep(0.0, 1.3, ax)));
    fire = mix(fire, vec3(1.0, 0.86, 0.5), spark * (1.0 - life) * 0.6);
    float glow = pow(0.5 + 0.5 * sin(uTime * (0.8 + aRand.z * 2.0) + seed * 50.0), 8.0) * step(0.55, aRand.y);
    vec3 ash = mix(vec3(0.20, 0.16, 0.14), vec3(1.0, 0.36, 0.06), glow * 0.9);
    ash = mix(ash, vec3(0.9, 0.28, 0.06), smoothstep(0.0, 0.12, uProgress) * 0.35);
    vColor = mix(ash, fire, smoothstep(0.0, 0.5, e));
    vAlpha = mix(0.55 + glow * 0.4, 0.85, e) * mix(1.0, 1.0 - life, spark * e);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPR * (0.55 + aRand.z * 0.9) * mix(0.75, 1.0, e) / -mv.z;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * vAlpha);
  }
`;

/* brasas que sobem soltas pela tela */
const emberVertex = /* glsl */ `
  uniform float uTime;
  uniform float uHeat;
  uniform float uPR;
  attribute vec4 aSeed;
  varying float vA;
  void main() {
    float life = fract(uTime * (0.05 + aSeed.w * 0.07) + aSeed.x);
    vec3 p = vec3(aSeed.x * 12.0 - 6.0, -2.6 + life * 7.5, aSeed.y * 5.0 - 3.5);
    p.x += sin(uTime * 0.6 + aSeed.z * 30.0 + life * 5.0) * 0.4;
    vA = sin(life * 3.14159) * (0.3 + uHeat * 0.7);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (14.0 + aSeed.z * 22.0) * uPR / -mv.z;
  }
`;
const emberFragment = /* glsl */ `
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(1.0, 0.5, 0.15, a * vA);
  }
`;

/* halo: disco com gradiente radial (o "calor" atrás da ave e sobre as cinzas) */
const haloVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const haloFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

export function createPhoenixScene(canvas, { mobile = false, lowPower = false, reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  const maxPR = mobile ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPR));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  const bird = new THREE.Group();
  scene.add(bird);

  const rand = rng(2027);
  const COUNT = lowPower ? 6000 : mobile ? 9000 : 18000;
  const pts = samplePhoenix(COUNT, rand);

  const ash = new Float32Array(COUNT * 3);
  const target = new Float32Array(COUNT * 3);
  const rnd = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    const p = pts[i];
    const x = ((p.x - 60) / 60) * S;
    const y = ((60 - p.y) / 60) * S;
    const ax = Math.abs(x) / S;
    // profundidade: as asas curvam para trás, o corpo é um pouco mais cheio
    let z = -0.5 * ax ** 1.6 + (p.part === 2 ? 0.12 : 0) + (rand() - 0.5) * 0.06;
    target.set([x, y, z], i * 3);
    // monte de cinzas: disco achatado em forma de monte, abaixo da ave
    const r = 2.6 * Math.sqrt(rand());
    const th = rand() * Math.PI * 2;
    const hgt = (1 - r / 2.6) ** 2 * 0.55 * rand();
    ash.set([Math.cos(th) * r, -2.45 + hgt, Math.sin(th) * r * 0.75], i * 3);
    // as asas acendem por último, a partir do corpo
    const delay = clamp01((p.part === 2 ? 0.0 : p.part === 1 ? 0.25 : 0.3 + ax * 0.6) * 0.8 + rand() * 0.25);
    rnd.set([rand(), delay, rand(), p.part], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(target, 3));
  geo.setAttribute('aTarget', new THREE.BufferAttribute(target, 3));
  geo.setAttribute('aAsh', new THREE.BufferAttribute(ash, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uFlap: { value: 0 },
    uSize: { value: mobile ? 70 : 78 },
    uPR: { value: renderer.getPixelRatio() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  bird.add(points);

  // brasas soltas
  const EMBERS = lowPower ? 120 : mobile ? 180 : 420;
  const eSeed = new Float32Array(EMBERS * 4);
  for (let i = 0; i < EMBERS * 4; i++) eSeed[i] = rand();
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EMBERS * 3), 3));
  eGeo.setAttribute('aSeed', new THREE.BufferAttribute(eSeed, 4));
  eGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
  const eUniforms = { uTime: uniforms.uTime, uHeat: { value: 0 }, uPR: uniforms.uPR };
  const eMat = new THREE.ShaderMaterial({
    uniforms: eUniforms, vertexShader: emberVertex, fragmentShader: emberFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const embers = new THREE.Points(eGeo, eMat);
  bird.add(embers);

  // halos
  const haloGeo = new THREE.PlaneGeometry(1, 1);
  const makeHalo = (color, size) => {
    const m = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 } },
      vertexShader: haloVertex, fragmentShader: haloFragment,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(haloGeo, m);
    mesh.scale.setScalar(size);
    return mesh;
  };
  const coreHalo = makeHalo(0xff5a14, 9);
  coreHalo.position.set(0, 0.3, -1.2);
  bird.add(coreHalo);
  const floorHalo = makeHalo(0xff4a10, 7);
  floorHalo.rotation.x = -Math.PI / 2;
  floorHalo.position.set(0, -2.5, 0);
  bird.add(floorHalo);

  /* ---------- estado ---------- */
  let target01 = 0;
  let progress = 0;
  let time = reducedMotion ? 1.4 : 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let wide = true;

  function layout() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wide = camera.aspect > 1.05;
  }

  const look = new THREE.Vector3();
  function apply() {
    const p = progress;
    uniforms.uProgress.value = p;
    uniforms.uFlap.value = smooth(0.5, 0.8, p);
    eUniforms.uHeat.value = smooth(0.05, 0.6, p);
    coreHalo.material.uniforms.uOpacity.value = 0.12 + smooth(0.25, 0.7, p) * 0.55;
    floorHalo.material.uniforms.uOpacity.value = 0.35 * (1 - smooth(0.2, 0.6, p)) + 0.08;

    // câmera: começa olhando o monte de cinzas, termina de frente para a ave
    const k = smooth(0.0, 0.62, p);
    const out = smooth(0.7, 1.0, p);
    camera.position.set(pointer.sx * 0.5, THREE.MathUtils.lerp(2.6, 0.35, k) - pointer.sy * 0.25, THREE.MathUtils.lerp(9.2, 10.4, k) + out * 0.8);
    look.set(0, THREE.MathUtils.lerp(-1.9, 0.15, k), 0);

    // posição da ave: à direita do texto no desktop, centralizada e acima no celular
    if (wide) {
      const shift = Math.min(2.9, 1.55 * camera.aspect);
      bird.position.set(shift, out * 0.35, 0);
      look.x = 0;
      bird.scale.setScalar(1);
    } else {
      // retrato: a ave encolhe com a largura e sobe para o terço de cima
      const sc = Math.min(0.85, camera.aspect * 1.4);
      bird.scale.setScalar(sc);
      bird.position.set(0, 1.0 + (1 - sc) * 1.6 - out * 0.3, 0);
    }
    camera.lookAt(look);
    bird.rotation.y = pointer.sx * 0.32 + Math.sin(time * 0.35) * 0.06 * k;
    bird.rotation.x = pointer.sy * 0.06;
  }

  function render() { renderer.render(scene, camera); }

  layout();
  apply();
  render();

  return {
    get progress() { return progress; },
    setProgress(t) { target01 = clamp01(t); if (reducedMotion) { progress = target01; apply(); render(); } },
    setPointer(x, y) { pointer.x = x; pointer.y = y; },
    frame(dt) {
      const d = Math.min(dt, 0.05);
      time += d;
      uniforms.uTime.value = time;
      progress += (target01 - progress) * Math.min(1, d * 6);
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, d * 3);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, d * 3);
      apply();
      render();
    },
    renderOnce() { progress = target01; uniforms.uTime.value = time; apply(); render(); },
    resize() { layout(); apply(); render(); },
    dispose() {
      geo.dispose(); mat.dispose();
      eGeo.dispose(); eMat.dispose();
      haloGeo.dispose(); coreHalo.material.dispose(); floorHalo.material.dispose();
      renderer.dispose();
    },
  };
}
