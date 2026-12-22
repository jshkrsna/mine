"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CONFIG = {
  chars: " .,:;=+*oO#%8@", // gelap -> terang
  color: "#cfd0ff",
  flapSpeed: 14,
  flapAmp: 0.35,
  trail: 8, // makin kecil, jejak makin panjang
  // Jalur selama scroll: [x, y, z]. x/y dari -1 (kiri/bawah) sampai 1 (kanan/atas)
  breathe: 0.4,
  path: [
    [0.45, 0.15, 0],
    [-0.45, 0.1, -6],
    [0.35, -0.05, 1.3],
    [-0.4, 0.1, -5],
    [0.1, 0, 1],
  ] as [number, number, number][],
  
};

function createGlyphAtlas(chars: string, size = 64) {
  const canvas = document.createElement("canvas");
  canvas.width = size * chars.length;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.font = `${size * 0.9}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  [...chars].forEach((c, i) => ctx.fillText(c, (i + 0.5) * size, size / 2));
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

// u: pangkal -> ujung, v: tepi depan -> tepi belakang
function wingPoint(u: number, v: number, L: number, C: number) {
  const w = Math.sqrt(Math.max(0, Math.sin(Math.PI * u ** 1.2)));
  const camber = C * 0.22 * Math.sin(Math.PI * v);
  const ripple = 0.025 * Math.sin(v * Math.PI * 5);
  const twist = (0.5 - v) * C * 0.35 * u;
  const droop = -0.1 * L * u * u;
  return new THREE.Vector3(
    u * L,
    (camber + ripple + twist) * w + droop,
    THREE.MathUtils.lerp(-C * 0.3 * w, C * 0.7 * w, v),
  );
}

// Kepala menghadap -Z, sayap ke arah X
function buildDragonfly() {
  const model = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.12 });
  const wingMat = new THREE.MeshStandardMaterial({
    color: "#9a9a9a",
    roughness: 0.4,
    metalness: 0.1,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const edgeMat = new THREE.LineBasicMaterial({ color: "#ffffff" });
  const veinMat = new THREE.LineBasicMaterial({ color: "#a8a8a8" });

  const ball = (
    mat: THREE.Material,
    r: number,
    x: number,
    y: number,
    z: number,
    stretch = 1,
  ) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
    mesh.position.set(x, y, z);
    mesh.scale.z = stretch;
    model.add(mesh);
  };
  ball(bodyMat, 0.3, 0, 0, 0, 1.45); // toraks
  ball(bodyMat, 0.17, 0, 0, -0.58); // kepala
  ball(eyeMat, 0.16, 0.14, 0.07, -0.66); // mata
  ball(eyeMat, 0.16, -0.14, 0.07, -0.66);

  const segments = Array.from({ length: 10 }, (_, i) => {
    const seg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.125 - i * 0.006, 0.12, 4, 14),
      bodyMat,
    );
    seg.rotation.x = Math.PI / 2 + i * 0.042;
    seg.position.z = 0.5 + i * 0.23;
    model.add(seg);
    return seg;
  });

  const makeWing = (side: 1 | -1, z: number, L: number, C: number, sweep: number, phase: number) => {
    const geo = new THREE.PlaneGeometry(1, 1, 28, 16);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const p = wingPoint(uv.getX(i), uv.getY(i), L, C);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();

    const vein = (v: number, mat: THREE.LineBasicMaterial) => {
      const points = Array.from({ length: 33 }, (_, i) => wingPoint(i / 32, v, L, C));
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), mat);
    };

    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.2, z);
    pivot.scale.x = side;
    pivot.add(
      new THREE.Mesh(geo, wingMat),
      vein(0, edgeMat),
      vein(0.35, veinMat),
      vein(1, veinMat),
    );
    model.add(pivot);
    return { pivot, side, sweep, phase };
  };

  const wings = ([1, -1] as const).flatMap((side) => [
    makeWing(side, -0.15, 2.5, 0.65, 0.16, 0),
    makeWing(side, 0.2, 2.3, 0.9, -0.2, -1.4),
  ]);

  model.position.z = -0.8;
  return { model, wings, segments };
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Menghaluskan perubahan karakter + jejak gerak
const trailShader = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tPrev;
  uniform float uDecay;
  uniform float uFollow;
  varying vec2 vUv;

  void main() {
    vec3 src = texture2D(tScene, vUv).rgb;
    float now = dot(src, vec3(0.2126, 0.7152, 0.0722));
    now = pow(clamp(now, 0.0, 1.0), 0.4545);
    float prev = texture2D(tPrev, vUv).r;
    float trail = max(min(prev, 0.55) * uDecay - 0.004, 0.0);
    float lum = now > 0.02 ? mix(prev, now, uFollow) : trail;
    gl_FragColor = vec4(vec3(lum), 1.0);
  }
`;

const asciiShader = /* glsl */ `
  uniform sampler2D tLum;
  uniform sampler2D tGlyphs;
  uniform vec2 uGrid;
  uniform float uCount;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 grid = vUv * uGrid;
    float lum = texture2D(tLum, (floor(grid) + 0.5) / uGrid).r;
    float index = min(floor(lum * uCount), uCount - 1.0);
    vec2 glyphUv = vec2((index + fract(grid.x)) / uCount, fract(grid.y));
    float glyph = texture2D(tGlyphs, glyphUv).a;
    gl_FragColor = vec4(uColor, glyph * uOpacity * mix(0.25, 1.0, lum));
    #include <colorspace_fragment>
  }
`;

function makePass(material: THREE.ShaderMaterial) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  return scene;
}

export default function DragonflyScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, powerPreference: "low-power" });
    } catch {
      return; // WebGL nggak ada: halaman tetap jalan tanpa background
    }
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const { clamp } = THREE.MathUtils;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- Scene ---
    const scene = new THREE.Scene();
    const fog = new THREE.Fog("#000000", 4, 8.5);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
    camera.position.z = 5.2;
    const key = new THREE.DirectionalLight("#ffffff", 3.2);
    key.position.set(-3, 4, 4);
    const rim = new THREE.DirectionalLight("#ffffff", 2);
    rim.position.set(3, -1, -4);
    scene.add(key, rim, new THREE.HemisphereLight("#ffffff", "#000000", 0.35));

    const { model, wings, segments } = buildDragonfly();
    const flight = new THREE.Group();
    flight.add(model);
    scene.add(flight);

    // --- Render pass: 1 piksel = 1 karakter ---
    const makeTarget = (samples: number) =>
      new THREE.WebGLRenderTarget(1, 1, {
        samples,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
      });
    const target = makeTarget(4);
    let front = makeTarget(0);
    let back = makeTarget(0);
    const glyphs = createGlyphAtlas(CONFIG.chars);
    const grid = new THREE.Vector2(1, 1);

    const trailUniforms = {
      tScene: { value: target.texture },
      tPrev: { value: back.texture },
      uDecay: { value: 0 },
      uFollow: { value: 1 },
    };
    const asciiUniforms = {
      tLum: { value: front.texture },
      tGlyphs: { value: glyphs },
      uGrid: { value: grid },
      uCount: { value: CONFIG.chars.length },
      uColor: { value: new THREE.Color(CONFIG.color) },
      uOpacity: { value: 0 },
    };
    const trailPass = makePass(
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader: trailShader,
        depthTest: false,
        depthWrite: false,
        uniforms: trailUniforms,
      }),
    );
    const asciiPass = makePass(
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader: asciiShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: asciiUniforms,
      }),
    );
    const passCamera = new THREE.OrthographicCamera();

    // --- State ---
    const curve = new THREE.CatmullRomCurve3(
      CONFIG.path.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    const view = { halfW: 1, halfH: 1, size: 1, spread: 1, opacity: 0.5 };
    const pointer = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const pos = new THREE.Vector3();
    const next = new THREE.Vector3();
    let first: Element | null = null;
    let passed = false;
    let progress = 0;
    let ready = false;
    let enterA = 0;
    let enter = 0;
    let pathA = 0;
    let path = 0;
    let heading = Math.PI / 2; // menghadap kiri
    let yaw = heading;
    let roll = 0;
    let time = 0;
    let flapPhase = 0;
    let last = performance.now();
    let raf = 0;

    // Halaman pertama udah lewat belum? Sisa scroll = progres jalur.
    const measure = () => {
      if (!first?.isConnected) first = document.querySelector("[data-first-page]");
      const y = window.scrollY;
      const vh = window.innerHeight;
      const start = first ? first.getBoundingClientRect().bottom + y : vh;
      const max = document.documentElement.scrollHeight - vh;
      passed = y >= start - 2;
      progress = max > start ? clamp((y - start) / (max - start), 0, 1) : 0;
    };

    const update = (dt: number) => {
      measure();
      const ease = (rate: number) => (reduced ? 1 : 1 - Math.exp(-rate * dt));

      enterA += ((passed ? 1 : 0) - enterA) * ease(3.2);
      enter += (enterA - enter) * ease(3.2);
      pathA += ((reduced ? 0 : progress) - pathA) * ease(4);
      path += (pathA - path) * ease(4);

      if (!passed && enter < 0.002) {
        ready = false;
        return false; // tersembunyi: nggak usah render
      }

      // Posisi di jalur + terbang masuk dari kanan
      const out = 1 - enter;
      curve.getPoint(path, next);
      const near = next.z > 0 ? view.spread : 1; // di HP jangan kedeketan
      const z = Math.min(next.z * near - out * 3, 1.6);
      const depth = (camera.position.z - z) / camera.position.z;
      next.set(
        (next.x * view.halfW * view.spread + out * (view.halfW + 3 * view.size)) * depth,
        (next.y * view.halfH + out * view.halfH * 0.5) * depth,
        z,
      );
      if (!ready) {
        pos.copy(next);
        ready = true;
      }

      // Kepala ngikutin arah gerak
      let speed = 0;
      if (dt > 0) {
        const vx = (next.x - pos.x) / dt;
        const vy = (next.y - pos.y) / dt;
        const vz = (next.z - pos.z) / dt;
        speed = Math.hypot(vx, vy, vz);
        if (speed > 0.25) heading = Math.atan2(-vx, vy * 0.5 - vz * 0.35);
      }
      pos.copy(next);

      const diff = Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw));
      yaw += diff * ease(2.6);
      roll += (clamp(diff * 0.55, -0.6, 0.6) - roll) * ease(4);
      look.x += (pointer.x - look.x) * ease(4);
      look.y += (pointer.y - look.y) * ease(4);

      time += dt;
      flapPhase += dt * (CONFIG.flapSpeed + Math.min(speed, 5) * 2);

      wings.forEach(({ pivot, side, sweep, phase }) => {
        const flap = 0.18 + Math.sin(flapPhase + phase) * CONFIG.flapAmp;
        pivot.rotation.set(0, side * sweep, side * flap);
      });
      segments.forEach((seg, i) => {
        seg.position.y = -0.005 * i * i + Math.sin(time * 1.6 - i * 0.4) * 0.012 * i;
      });
      const zNow = pos.z + Math.sin(time * 0.45) * CONFIG.breathe * enter;
      const dist = camera.position.z - zNow;
      fog.near = dist - 1.2; // kabut ikut capung, biar nggak hilang pas jauh
      fog.far = dist + 3.3;
      flight.position.set(
        pos.x + look.x * 0.15,
        pos.y - look.y * 0.1 + Math.sin(time * 0.8) * 0.12,
        zNow,
      );
      flight.rotation.set(
        0.6 + look.y * 0.2,
        yaw + Math.sin(time * 0.35) * 0.25 + look.x * 0.2,
        roll + Math.sin(time * 0.5) * 0.1,
      );
      return true;
    };

    const draw = (dt: number) => {
      trailUniforms.uDecay.value = Math.exp(-CONFIG.trail * dt);
      trailUniforms.uFollow.value = 1 - Math.exp(-25 * dt);
      trailUniforms.tPrev.value = back.texture;
      asciiUniforms.tLum.value = front.texture;
      asciiUniforms.uOpacity.value = view.opacity * enter * enter * (3 - 2 * enter);

      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(front);
      renderer.render(trailPass, passCamera);
      renderer.setRenderTarget(null);
      renderer.render(asciiPass, passCamera);
      [front, back] = [back, front];
    };

    const still = () => {
      update(0);
      draw(1);
    };

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      const cell = w < 640 ? 5 : w < 1200 ? 6 : 7;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      grid.set(Math.ceil(w / cell), Math.ceil(h / cell));
      [target, front, back].forEach((t) => t.setSize(grid.x, grid.y));

      view.halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      view.halfW = view.halfH * camera.aspect;
      view.size = clamp((view.halfW * 2) / 7, 0.38, 0.9);
      view.spread = clamp(camera.aspect / 1.2, 0.45, 1);
      view.opacity = w < 768 ? 0.4 : 0.55; // di HP teksnya selebar layar
      flight.scale.setScalar(view.size);

      if (reduced) still();
      else draw(1);
    };

    const tick = (now: number) => {
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      if (update(dt)) draw(dt);
      raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    if (reduced) {
      window.addEventListener("scroll", still, { passive: true });
    } else {
      if (window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener("pointermove", onPointer, { passive: true });
      }
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", still);
      window.removeEventListener("pointermove", onPointer);
      [scene, trailPass, asciiPass].forEach((s) =>
        s.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          (mesh.material as THREE.Material | undefined)?.dispose();
        }),
      );
      [target, front, back].forEach((t) => t.dispose());
      glyphs.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100lvh", // nggak loncat pas address bar HP ngumpet
        zIndex: 1,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
}