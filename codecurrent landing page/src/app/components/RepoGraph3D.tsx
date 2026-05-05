import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type NodeDef = { id: string; label: string; size: number; color: number; primary?: boolean };

const NODE_DEFS: NodeDef[] = [
  { id: "core", label: "core", size: 1.4, color: 0xff3a4a, primary: true },
  { id: "ui", label: "ui", size: 0.9, color: 0xff6a5a },
  { id: "api", label: "api", size: 0.95, color: 0xff5a3a },
  { id: "auth", label: "auth", size: 0.8, color: 0xff8a5a },
  { id: "db", label: "db", size: 0.95, color: 0xcc1020 },
  { id: "utils", label: "utils", size: 0.7, color: 0xff8a8a },
  { id: "cli", label: "cli", size: 0.7, color: 0xffb05f },
  { id: "edge", label: "edge", size: 0.75, color: 0xff5050 },
  { id: "test", label: "test", size: 0.7, color: 0xff7070 },
  { id: "docs", label: "docs", size: 0.65, color: 0xffa080 },
  { id: "build", label: "build", size: 0.8, color: 0xff4030 },
  { id: "rsc", label: "rsc", size: 0.75, color: 0xff5f8f },
];

const EDGES: [string, string][] = [
  ["core", "ui"], ["core", "api"], ["core", "auth"], ["core", "db"], ["core", "cli"],
  ["core", "edge"], ["core", "rsc"], ["api", "db"], ["ui", "auth"], ["utils", "core"],
  ["api", "auth"], ["test", "core"], ["test", "ui"], ["docs", "core"], ["build", "core"],
  ["build", "edge"], ["rsc", "ui"], ["edge", "api"], ["utils", "api"], ["utils", "ui"],
];

export function RepoGraph3D({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || webglUnavailable) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08020a, 0.04);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    camera.position.set(0, 2, 22);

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

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // lighting
    scene.add(new THREE.AmbientLight(0x441010, 0.6));
    const key = new THREE.PointLight(0xff4040, 60, 80);
    key.position.set(8, 6, 8);
    scene.add(key);
    const rim = new THREE.PointLight(0xff8050, 40, 60);
    rim.position.set(-8, -4, 6);
    scene.add(rim);

    // distribute nodes on a sphere-ish layout
    const positions = new Map<string, THREE.Vector3>();
    NODE_DEFS.forEach((n, i) => {
      if (n.primary) {
        positions.set(n.id, new THREE.Vector3(0, 0, 0));
        return;
      }
      const phi = Math.acos(1 - 2 * ((i + 0.5) / NODE_DEFS.length));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 7 + Math.random() * 1.5;
      positions.set(
        n.id,
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta) * 0.6,
          r * Math.cos(phi)
        )
      );
    });

    type NodeMesh = { def: NodeDef; group: THREE.Group; basePos: THREE.Vector3; phase: number };
    const nodeMeshes: NodeMesh[] = [];

    NODE_DEFS.forEach(def => {
      const group = new THREE.Group();
      const pos = positions.get(def.id)!;
      group.position.copy(pos);

      // core sphere
      const geom = new THREE.IcosahedronGeometry(def.size, 1);
      const mat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: def.primary ? 1.4 : 0.7,
        roughness: 0.3,
        metalness: 0.4,
      });
      const sphere = new THREE.Mesh(geom, mat);
      group.add(sphere);

      // glow halo
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(def.size * 1.8, 24, 24),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uColor: { value: new THREE.Color(def.color) } },
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vView;
            void main(){
              vec4 mv = modelViewMatrix * vec4(position,1.0);
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            varying vec3 vNormal;
            varying vec3 vView;
            void main(){
              float f = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.5);
              gl_FragColor = vec4(uColor, f * 0.6);
            }
          `,
        })
      );
      group.add(halo);

      // ring for primary
      if (def.primary) {
        const ringGeom = new THREE.TorusGeometry(2.4, 0.04, 16, 100);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.6 });
        const ring1 = new THREE.Mesh(ringGeom, ringMat);
        ring1.rotation.x = Math.PI / 2;
        const ring2 = new THREE.Mesh(ringGeom, ringMat.clone());
        ring2.rotation.y = Math.PI / 3;
        ring2.scale.setScalar(1.4);
        group.add(ring1, ring2);
      }

      scene.add(group);
      nodeMeshes.push({ def, group, basePos: pos.clone(), phase: Math.random() * Math.PI * 2 });
    });

    // edges
    type EdgeData = { line: THREE.Line; from: NodeMesh; to: NodeMesh };
    const edges: EdgeData[] = [];
    EDGES.forEach(([aId, bId]) => {
      const a = nodeMeshes.find(n => n.def.id === aId)!;
      const b = nodeMeshes.find(n => n.def.id === bId)!;
      const geometry = new THREE.BufferGeometry();
      geometry.setFromPoints([a.basePos, b.basePos]);
      const material = new THREE.LineBasicMaterial({
        color: 0xff5050,
        transparent: true,
        opacity: 0.18,
      });
      const line = new THREE.Line(geometry, material);
      scene.add(line);
      edges.push({ line, from: a, to: b });
    });

    // particles flowing along edges
    const particleCount = EDGES.length * 3;
    const particleGeom = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    particleGeom.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeom.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    const particleStates = Array.from({ length: particleCount }, (_, i) => ({
      edgeIdx: i % EDGES.length,
      t: Math.random(),
      speed: 0.15 + Math.random() * 0.25,
    }));

    // background star dust
    const dustCount = 400;
    const dustGeom = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 25 + Math.random() * 30;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      dustPos[i * 3] = r * Math.sin(p) * Math.cos(t);
      dustPos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      dustPos[i * 3 + 2] = r * Math.cos(p);
    }
    dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(
      dustGeom,
      new THREE.PointsMaterial({
        size: 0.06,
        color: 0xff7070,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(dust);

    // mouse parallax
    const mouse = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onMove = (e: MouseEvent) => {
      const r = mount.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    mount.addEventListener("mousemove", onMove);

    let raf = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const tick = () => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      const t = (now - startTime) / 1000;
      lastTime = now;

      mouse.x += (target.x - mouse.x) * 0.05;
      mouse.y += (target.y - mouse.y) * 0.05;

      // breathing nodes
      nodeMeshes.forEach(n => {
        const offset = Math.sin(t * 0.6 + n.phase) * 0.4;
        n.group.position.copy(n.basePos).addScalar(0).setY(n.basePos.y + offset);
        n.group.rotation.y += dt * 0.3;
        n.group.rotation.x += dt * 0.15;
      });

      // update edge endpoints
      edges.forEach(e => {
        const arr = (e.line.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
        arr[0] = e.from.group.position.x;
        arr[1] = e.from.group.position.y;
        arr[2] = e.from.group.position.z;
        arr[3] = e.to.group.position.x;
        arr[4] = e.to.group.position.y;
        arr[5] = e.to.group.position.z;
        e.line.geometry.attributes.position.needsUpdate = true;
      });

      // particles
      particleStates.forEach((p, i) => {
        p.t += dt * p.speed;
        if (p.t > 1) p.t -= 1;
        const edge = edges[p.edgeIdx];
        const a = edge.from.group.position;
        const b = edge.to.group.position;
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const z = a.z + (b.z - a.z) * p.t;
        pPositions[i * 3] = x;
        pPositions[i * 3 + 1] = y;
        pPositions[i * 3 + 2] = z;
        const fade = Math.sin(p.t * Math.PI);
        pColors[i * 3] = 1.0 * fade;
        pColors[i * 3 + 1] = 0.4 * fade;
        pColors[i * 3 + 2] = 0.3 * fade;
      });
      particleGeom.attributes.position.needsUpdate = true;
      particleGeom.attributes.color.needsUpdate = true;

      // camera orbit + parallax
      const radius = 22;
      const baseAngle = t * 0.08;
      camera.position.x = Math.sin(baseAngle) * radius + mouse.x * 1.5;
      camera.position.z = Math.cos(baseAngle) * radius;
      camera.position.y = 2 + mouse.y * -1.2;
      camera.lookAt(0, 0, 0);

      dust.rotation.y += dt * 0.02;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mount.removeEventListener("mousemove", onMove);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
      scene.traverse(obj => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[];
        if (Array.isArray(mat)) mat.forEach(m => m.dispose());
        else if (mat) mat.dispose();
      });
    };
  }, [webglUnavailable]);

  if (webglUnavailable) {
    return (
      <div className={`w-full h-full relative overflow-hidden bg-black ${className}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(239,68,68,0.22),transparent_42%),linear-gradient(rgba(239,68,68,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(239,68,68,0.08)_1px,transparent_1px)] bg-[length:auto,28px_28px,28px_28px]" />
        <div className="absolute inset-8 rounded-full border border-red-500/20" />
        <div className="absolute left-1/2 top-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-red-400/40 bg-red-500/15 shadow-[0_0_60px_rgba(239,68,68,0.5)]" />
        {["core", "ui", "api", "auth", "db", "edge", "test", "docs"].map((label, index) => {
          const angle = (index / 8) * Math.PI * 2;
          const x = 50 + Math.cos(angle) * 32;
          const y = 50 + Math.sin(angle) * 26;
          return (
            <div
              key={label}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-red-400/30 bg-red-500/10 px-2 py-1 text-[9px] text-red-100/70"
              style={{ left: `${x}%`, top: `${y}%`, fontFamily: "ui-monospace, monospace" }}
            >
              {label}
            </div>
          );
        })}
      </div>
    );
  }

  return <div ref={mountRef} className={`w-full h-full ${className}`} />;
}
