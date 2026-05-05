import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";

type Props = {
  density?: number;
  intensity?: number;
  scrollDriven?: boolean;
  interactive?: boolean;
};

export type RepoCityHandle = {
  setRepo: (urlOrSeed: string) => void;
};

// deterministic PRNG from a string seed
function hash32(s: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MODULE_TAGS = [
  "core", "router", "compiler", "auth", "cache", "ssr", "edge",
  "api", "ui", "store", "queue", "jobs", "telemetry", "graphql",
  "db", "migrations", "schema", "search", "indexer", "diff",
  "parser", "ast", "lint", "format", "build", "bundle", "runtime",
  "ws", "stream", "sync", "agent", "infer", "scheduler",
];

// per-section camera keyframes: [angleBase, radius, height, lookY]
const KEYFRAMES = [
  { angle: 0.0, radius: 34, height: 22, lookY: 3 }, // hero
  { angle: 0.6, radius: 24, height: 14, lookY: 2 }, // howItWorks
  { angle: 1.3, radius: 18, height: 9,  lookY: 4 }, // features
  { angle: 2.0, radius: 22, height: 7,  lookY: 5 }, // samples
  { angle: 2.6, radius: 28, height: 12, lookY: 4 }, // usecases
  { angle: 3.2, radius: 36, height: 24, lookY: 3 }, // cta
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function sampleKeyframes(p: number) {
  const segs = KEYFRAMES.length - 1;
  const x = Math.max(0, Math.min(0.999, p)) * segs;
  const i = Math.floor(x);
  const t = x - i;
  // smoothstep
  const s = t * t * (3 - 2 * t);
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  return {
    angle: lerp(a.angle, b.angle, s),
    radius: lerp(a.radius, b.radius, s),
    height: lerp(a.height, b.height, s),
    lookY: lerp(a.lookY, b.lookY, s),
  };
}

export const RepoCity3D = forwardRef<RepoCityHandle, Props>(function RepoCity3D(
  { density = 1, intensity = 1, scrollDriven = false, interactive = false },
  ref
) {
  const mountRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  const scrollProg = useRef(0);
  const seedRef = useRef("vercel/next.js");
  const rebuildRef = useRef<(() => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const [hover, setHover] = useState<{
    x: number;
    y: number;
    name: string;
    loc: number;
    activity: number;
    subsystem: string;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    setRepo(urlOrSeed: string) {
      seedRef.current = urlOrSeed;
      rebuildRef.current?.();
    },
  }));

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || webglUnavailable) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08020a, 0.025);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    camera.position.set(28, 22, 28);
    camera.lookAt(0, 2, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // --- Sky dome (gradient backdrop)
    const skyGeo = new THREE.SphereGeometry(180, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x080207) },
        midColor: { value: new THREE.Color(0x2a0610) },
        horizon: { value: new THREE.Color(0x4a0e1a) },
      },
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vWorld;
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizon;
        void main() {
          float h = normalize(vWorld).y;
          vec3 c1 = mix(horizon, midColor, smoothstep(-0.05, 0.35, h));
          vec3 c2 = mix(c1, topColor, smoothstep(0.35, 1.0, h));
          gl_FragColor = vec4(c2, 1.0);
        }
      `,
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    scene.add(sky);

    // --- God-rays (volumetric beams from a high point)
    const godRays: { mesh: THREE.Mesh; baseOpacity: number; phase: number }[] = [];
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xff5a2a,
      transparent: true,
      opacity: 0.05,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = 14 + (i % 3) * 6;
      const coneGeo = new THREE.ConeGeometry(2.4 + (i % 2) * 1.4, 70, 24, 1, true);
      const m = new THREE.Mesh(coneGeo, rayMat.clone());
      m.position.set(Math.cos(a) * r, 32, Math.sin(a) * r);
      m.lookAt(Math.cos(a + 0.3) * r * 0.4, 0, Math.sin(a + 0.3) * r * 0.4);
      // cones default point +Y; rotate so wide end is up, beams pour down
      m.rotation.x += Math.PI; // flip
      scene.add(m);
      godRays.push({ mesh: m, baseOpacity: 0.04 + (i % 3) * 0.015, phase: i });
    }

    const ambient = new THREE.AmbientLight(0x331111, 0.6);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xff4d4d, 1.1 * intensity);
    key.position.set(15, 25, 10);
    scene.add(key);
    const rim = new THREE.PointLight(0xff7a3a, 1.4 * intensity, 80, 2);
    rim.position.set(-12, 8, -10);
    scene.add(rim);
    const accent = new THREE.PointLight(0x66ccff, 0.6, 60, 2);
    accent.position.set(10, 4, -14);
    scene.add(accent);

    const groundGeo = new THREE.PlaneGeometry(120, 120);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1a0508,
      metalness: 0.7,
      roughness: 0.4,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    scene.add(ground);

    const grid = new THREE.GridHelper(120, 60, 0x551122, 0x220609);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    scene.add(grid);

    const SUBSYSTEMS = [
      { color: new THREE.Color(0xff3a3a), name: "core" },
      { color: new THREE.Color(0xff7a2a), name: "services" },
      { color: new THREE.Color(0xc01030), name: "data" },
      { color: new THREE.Color(0x66ccff), name: "edge" },
    ];

    const sharedBoxGeo = new THREE.BoxGeometry(1, 1, 1);

    type Building = {
      mesh: THREE.Mesh;
      glow: THREE.Mesh;
      base: number;
      pulse: number;
      activity: number;
      pos: THREE.Vector3;
      name: string;
      loc: number;
      subsystem: string;
    };
    let buildings: Building[] = [];
    const arcsGroup = new THREE.Group();
    scene.add(arcsGroup);
    const pulsesGroup = new THREE.Group();
    scene.add(pulsesGroup);
    const pulseGeo = new THREE.SphereGeometry(0.08, 8, 8);

    type Pulse = { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; t: number; speed: number };
    let pulses: Pulse[] = [];

    function clearCity() {
      buildings.forEach(b => {
        scene.remove(b.mesh);
        scene.remove(b.glow);
        (b.mesh.material as THREE.Material).dispose();
        (b.glow.material as THREE.Material).dispose();
      });
      buildings = [];
      arcsGroup.children.slice().forEach(c => {
        const line = c as THREE.Line;
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
        arcsGroup.remove(line);
      });
      pulsesGroup.children.slice().forEach(c => {
        (c as THREE.Mesh).geometry?.dispose?.();
        ((c as THREE.Mesh).material as THREE.Material).dispose();
        pulsesGroup.remove(c);
      });
      pulses = [];
    }

    function buildCity() {
      clearCity();
      const seed = seedRef.current;
      const rand = mulberry32(hash32(seed));

      const GRID_N = Math.floor(11 * density);
      const SPACING = 2.6;

      for (let gx = -GRID_N; gx <= GRID_N; gx++) {
        for (let gz = -GRID_N; gz <= GRID_N; gz++) {
          const r = rand();
          if (r < 0.35) continue;
          if ((gx % 4 === 0 || gz % 4 === 0) && r < 0.7) continue;

          const x = gx * SPACING + (r - 0.5) * 0.6;
          const z = gz * SPACING + (r - 0.5) * 0.6;
          const distFromCenter = Math.sqrt(gx * gx + gz * gz);
          const heightBoost = Math.max(0.2, 1 - distFromCenter / (GRID_N * 1.5));

          const h = (0.6 + r * r * 8) * heightBoost + 0.4;
          const w = 0.9 + (r % 0.4);
          const d = 0.9 + ((r * 1.7) % 0.4);

          const colorIdx = r > 0.97 ? 3 : r > 0.7 ? 1 : r > 0.45 ? 2 : 0;
          const sub = SUBSYSTEMS[colorIdx];
          const activity = Math.pow(r, 2);

          const mat = new THREE.MeshStandardMaterial({
            color: sub.color.clone().multiplyScalar(0.25),
            emissive: sub.color.clone(),
            emissiveIntensity: 0.15 + activity * 0.6,
            metalness: 0.85,
            roughness: 0.25,
          });
          const mesh = new THREE.Mesh(sharedBoxGeo, mat);
          mesh.scale.set(w, h, d);
          mesh.position.set(x, h / 2, z);
          scene.add(mesh);

          const glowMat = new THREE.MeshBasicMaterial({
            color: sub.color,
            transparent: true,
            opacity: 0.5 + activity * 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const glow = new THREE.Mesh(sharedBoxGeo, glowMat);
          glow.scale.set(w * 1.02, 0.05, d * 1.02);
          glow.position.set(x, h + 0.02, z);
          scene.add(glow);

          const tagBase = MODULE_TAGS[Math.floor(rand() * MODULE_TAGS.length)];
          const suffix = Math.floor(rand() * 99);
          const name = `${sub.name}/${tagBase}${suffix > 9 ? `-${suffix}` : ""}`;
          const loc = Math.floor(200 + r * 12000 * heightBoost);

          buildings.push({
            mesh,
            glow,
            base: h,
            pulse: r * Math.PI * 2,
            activity,
            pos: new THREE.Vector3(x, h, z),
            name,
            loc,
            subsystem: sub.name,
          });
        }
      }

      const tall = buildings
        .filter(b => b.base > 3)
        .sort((a, b) => b.base - a.base)
        .slice(0, 28);

      for (let i = 0; i < tall.length; i++) {
        const a = tall[i];
        const b = tall[(i * 3 + 1) % tall.length];
        if (a === b) continue;
        const start = new THREE.Vector3(a.pos.x, a.base + 0.1, a.pos.z);
        const end = new THREE.Vector3(b.pos.x, b.base + 0.1, b.pos.z);
        const mid = start.clone().lerp(end, 0.5);
        mid.y += start.distanceTo(end) * 0.35;
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const points = curve.getPoints(28);
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const mat = new THREE.LineBasicMaterial({
          color: 0xff5a3a,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
        });
        arcsGroup.add(new THREE.Line(geo, mat));
      }

      const pulseCount = 24;
      for (let i = 0; i < pulseCount; i++) {
        const a = tall[i % tall.length];
        const b = tall[(i * 5 + 2) % tall.length];
        if (!a || !b || a === b) continue;
        const start = new THREE.Vector3(a.pos.x, a.base + 0.1, a.pos.z);
        const end = new THREE.Vector3(b.pos.x, b.base + 0.1, b.pos.z);
        const mid = start.clone().lerp(end, 0.5);
        mid.y += start.distanceTo(end) * 0.35;
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const pmat = new THREE.MeshBasicMaterial({
          color: 0xffaa66,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
        });
        const pmesh = new THREE.Mesh(pulseGeo, pmat);
        pulsesGroup.add(pmesh);
        pulses.push({ mesh: pmesh, curve, t: rand(), speed: 0.0025 + rand() * 0.004 });
      }
    }

    rebuildRef.current = buildCity;
    buildCity();

    function resize() {
      const { clientWidth, clientHeight } = mount!;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / Math.max(clientHeight, 1);
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    function onMove(e: MouseEvent) {
      const r = mount!.getBoundingClientRect();
      mouse.current.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouse.current.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      mouse.current.cx = e.clientX;
      mouse.current.cy = e.clientY;
    }
    window.addEventListener("mousemove", onMove);

    function onScroll() {
      if (!scrollDriven) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollProg.current = Math.min(1, Math.max(0, window.scrollY / Math.max(max, 1)));
    }
    if (scrollDriven) {
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    let pingStart = -1;
    function onPing() {
      pingStart = performance.now();
    }
    window.addEventListener("codecurrent:sonarPing", onPing as EventListener);

    function onSetRepo(e: Event) {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail.length > 0) {
        seedRef.current = detail;
        rebuildRef.current?.();
      }
    }
    window.addEventListener("codecurrent:setRepo", onSetRepo as EventListener);

    // raycaster for hover-to-inspect & click-to-focus
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoveredIdx = -1;
    let hoverCheckAcc = 0;
    let focusTarget: { x: number; y: number; z: number; lookY: number } | null = null;
    let focusBlend = 0; // 0 = scroll keyframes, 1 = focused

    function onClick() {
      if (!interactive) return;
      ndc.x = mouse.current.x;
      ndc.y = -mouse.current.y;
      raycaster.setFromCamera(ndc, camera);
      const meshes = buildings.map(b => b.mesh);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      if (hit) {
        const b = buildings[meshes.indexOf(hit.object as THREE.Mesh)];
        focusTarget = {
          x: b.pos.x + 6,
          y: b.base + 4,
          z: b.pos.z + 6,
          lookY: b.base * 0.6,
        };
      } else {
        focusTarget = null;
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") focusTarget = null;
    }
    if (interactive) {
      mount.addEventListener("click", onClick);
      window.addEventListener("keydown", onKey);
    }

    let raf = 0;
    const startT = performance.now();

    function tick() {
      raf = requestAnimationFrame(tick);
      const t = (performance.now() - startT) / 1000;

      // focus blend
      const focusGoal = focusTarget ? 1 : 0;
      focusBlend += (focusGoal - focusBlend) * 0.06;

      // camera path — keyframes blended by scroll, optionally overridden by focus
      const kf = sampleKeyframes(scrollProg.current);
      const camAngle = t * 0.06 + kf.angle;
      const kfX = Math.cos(camAngle) * kf.radius + mouse.current.x * 3;
      const kfZ = Math.sin(camAngle) * kf.radius + mouse.current.y * 2;
      const kfY = kf.height + mouse.current.y * -2;

      const targetX = focusTarget ? lerp(kfX, focusTarget.x, focusBlend) : kfX;
      const targetZ = focusTarget ? lerp(kfZ, focusTarget.z, focusBlend) : kfZ;
      const targetY = focusTarget ? lerp(kfY, focusTarget.y, focusBlend) : kfY;
      const lookY = focusTarget ? lerp(kf.lookY, focusTarget.lookY, focusBlend) : kf.lookY;
      const lookX = focusTarget ? focusTarget.x - 6 : 0;
      const lookZ = focusTarget ? focusTarget.z - 6 : 0;

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.z += (targetZ - camera.position.z) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(lookX * focusBlend, lookY, lookZ * focusBlend);

      // sonar ping ripple — scale grid + buildings briefly
      if (pingStart > 0) {
        const elapsed = (performance.now() - pingStart) / 1000;
        const dur = 1.6;
        if (elapsed > dur) {
          pingStart = -1;
          (grid.material as THREE.Material).opacity = 0.35;
        } else {
          const wave = elapsed / dur;
          (grid.material as THREE.Material).opacity = 0.35 + (1 - wave) * 0.6;
          for (let i = 0; i < buildings.length; i++) {
            const b = buildings[i];
            const dist = Math.sqrt(b.pos.x * b.pos.x + b.pos.z * b.pos.z);
            const ringR = wave * 30;
            const proximity = Math.max(0, 1 - Math.abs(dist - ringR) / 4);
            const mat = b.mesh.material as THREE.MeshStandardMaterial;
            mat.emissiveIntensity += proximity * 1.5;
          }
        }
      }

      // god-rays sway + opacity
      for (let i = 0; i < godRays.length; i++) {
        const r = godRays[i];
        r.mesh.rotation.y = Math.sin(t * 0.2 + r.phase) * 0.08;
        (r.mesh.material as THREE.MeshBasicMaterial).opacity =
          r.baseOpacity * (0.7 + 0.3 * Math.sin(t * 0.6 + r.phase));
      }

      // dim non-focused buildings
      if (focusTarget) {
        const fx = focusTarget.x - 6;
        const fz = focusTarget.z - 6;
        for (let i = 0; i < buildings.length; i++) {
          const b = buildings[i];
          const dx = b.pos.x - fx;
          const dz = b.pos.z - fz;
          const dist = Math.sqrt(dx * dx + dz * dz);
          const near = Math.max(0, 1 - dist / 12);
          const mat = b.mesh.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity *= 0.3 + near * 0.9;
        }
      }

      // building pulses
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        const p = 0.5 + 0.5 * Math.sin(t * 1.4 + b.pulse);
        const mat = b.mesh.material as THREE.MeshStandardMaterial;
        const isHover = i === hoveredIdx;
        mat.emissiveIntensity = (isHover ? 1.4 : 0.15) + b.activity * (0.4 + p * 0.6);
        const gMat = b.glow.material as THREE.MeshBasicMaterial;
        gMat.opacity = (isHover ? 0.9 : 0.35) + b.activity * (0.3 + p * 0.5);
      }

      // travelling pulses
      const v = new THREE.Vector3();
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
        p.curve.getPoint(p.t, v);
        p.mesh.position.copy(v);
        const fade = Math.sin(p.t * Math.PI);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = fade;
      }

      // hover raycast (only in interactive/Explore mode, throttled)
      hoverCheckAcc++;
      if (interactive && hoverCheckAcc % 6 === 0) {
        ndc.x = mouse.current.x;
        ndc.y = -mouse.current.y;
        raycaster.setFromCamera(ndc, camera);
        const meshes = buildings.map(b => b.mesh);
        const hit = raycaster.intersectObjects(meshes, false)[0];
        if (hit) {
          const idx = meshes.indexOf(hit.object as THREE.Mesh);
          if (idx !== hoveredIdx) hoveredIdx = idx;
          const b = buildings[idx];
          // project building top to screen for stable anchoring
          const worldPos = new THREE.Vector3(b.pos.x, b.base + 0.4, b.pos.z);
          worldPos.project(camera);
          const sx = (worldPos.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-worldPos.y * 0.5 + 0.5) * window.innerHeight;
          setHover({
            x: sx,
            y: sy,
            name: b.name,
            loc: b.loc,
            activity: b.activity,
            subsystem: b.subsystem,
          });
        } else if (hoveredIdx !== -1) {
          hoveredIdx = -1;
          setHover(null);
        }
      } else if (!interactive && hoveredIdx !== -1) {
        hoveredIdx = -1;
        setHover(null);
      }

      renderer.render(scene, camera);
    }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("codecurrent:setRepo", onSetRepo as EventListener);
      window.removeEventListener("codecurrent:sonarPing", onPing as EventListener);
      mount.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey);
      skyGeo.dispose();
      skyMat.dispose();
      godRays.forEach(r => {
        r.mesh.geometry.dispose();
        (r.mesh.material as THREE.Material).dispose();
      });
      clearCity();
      renderer.dispose();
      sharedBoxGeo.dispose();
      pulseGeo.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [density, intensity, scrollDriven, interactive, webglUnavailable]);

  if (webglUnavailable) {
    return (
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(239,68,68,0.24),transparent_44%),linear-gradient(rgba(239,68,68,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(239,68,68,0.06)_1px,transparent_1px)] bg-[length:auto,90px_90px,90px_90px]" />
        <div className="absolute left-1/2 top-[48%] h-[42vh] w-[86vw] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-red-500/10 bg-red-950/10 blur-[1px]" />
        {Array.from({ length: 44 }).map((_, index) => {
          const col = index % 11;
          const row = Math.floor(index / 11);
          const height = 24 + ((index * 19) % 84);
          return (
            <div
              key={index}
              className="absolute bottom-[18%] w-5 rounded-t-sm border border-red-400/20 bg-gradient-to-t from-red-950/30 to-red-400/25 shadow-[0_0_24px_rgba(239,68,68,0.18)]"
              style={{
                left: `${13 + col * 7.2 + row * 1.8}%`,
                height,
                opacity: 0.38 + row * 0.1,
              }}
            />
          );
        })}
      </div>
    );
  }

  return (
    <>
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      {hover && <HoverCard hover={hover} />}
    </>
  );
});

function HoverCard({
  hover,
}: {
  hover: { x: number; y: number; name: string; loc: number; activity: number; subsystem: string };
}) {
  const CARD_W = 220;
  const CARD_H = 110;
  const PAD = 16;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  // anchor above the building; flip below if it would clip the top
  let left = hover.x - CARD_W / 2;
  let top = hover.y - CARD_H - PAD;
  let arrow: "down" | "up" = "down";
  if (top < 80) {
    top = hover.y + PAD;
    arrow = "up";
  }
  left = Math.max(12, Math.min(vw - CARD_W - 12, left));
  top = Math.max(12, Math.min(vh - CARD_H - 12, top));

  return (
    <div
      className="fixed z-[45] pointer-events-none"
      style={{ left, top, width: CARD_W }}
    >
      <div className="relative rounded-xl border border-red-500/30 bg-black/85 backdrop-blur-2xl px-3 py-2.5 shadow-[0_20px_60px_-15px_rgba(239,68,68,0.6)]">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
          <span className="text-[11px] text-red-100" style={{ fontFamily: "ui-monospace, monospace" }}>
            {hover.name}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[10px] text-red-100/60">
          <span>LOC</span>
          <span className="text-red-100/90 text-right" style={{ fontFamily: "ui-monospace, monospace" }}>
            {hover.loc.toLocaleString()}
          </span>
          <span>activity</span>
          <span className="text-red-100/90 text-right" style={{ fontFamily: "ui-monospace, monospace" }}>
            {Math.round(hover.activity * 100)}%
          </span>
          <span>subsystem</span>
          <span className="text-red-100/90 text-right">{hover.subsystem}</span>
        </div>
        {/* arrow pointer */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-black/85 border-red-500/30 ${
            arrow === "down" ? "bottom-[-4px] border-r border-b" : "top-[-4px] border-l border-t"
          }`}
        />
      </div>
    </div>
  );
}
