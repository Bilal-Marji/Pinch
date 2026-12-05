"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SimplexNoise } from "three/examples/jsm/math/SimplexNoise.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Backdrop salt crystals, drawn as line art: each chunk is a rounded,
// Himalayan-salt-like shape shown only by its outline and facet edges, over a
// barely-there frosted fill, so it reads as clear crystal (salt meets ice).
// Each one turns slowly on its own random axis.
//
// Light by design: no lighting, no transparency passes, 7 small meshes,
// capped pixel ratio, paused when the tab is hidden, one still frame under
// Reduce Motion, nothing under Reduce Transparency.

type Rock = {
  group: THREE.Group;
  lines: THREE.LineBasicMaterial;
  fill: THREE.MeshBasicMaterial;
  depth: number;
  axis: THREE.Vector3;
  speed: number;
  drift: number;
  phase: number;
  base: THREE.Vector3;
};

// x, y in view units at z = 0 (a phone sees about ±1.45 wide, ±3.15 tall), z depth, size, seed
const LAYOUT: [number, number, number, number, number][] = [
  [1.05, 2.55, 0.4, 0.46, 1],
  [-1.15, 1.2, -0.6, 0.4, 2],
  [0.95, -0.35, -1.2, 0.56, 3],
  [-0.85, -1.65, 0.2, 0.5, 4],
  [1.1, -2.55, -0.3, 0.36, 5],
  [-0.2, 3.0, -2.4, 0.3, 6],
  [0.1, -1.0, -3.2, 0.34, 7],
];

/**
 * An abstract rock-salt chunk: a low-detail rounded boulder pushed out by
 * broad noise, with flat facets. Every chunk uses the same recipe, so they look
 * like one family; the seed only changes the details.
 */
function rockGeometry(seed: number) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 1));
  const rand = mulberry(seed);
  const noise = new SimplexNoise({ random: rand });
  const sx = 0.88 + rand() * 0.1;
  const sy = 1.12 + rand() * 0.14;
  const sz = 0.84 + rand() * 0.1;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const big = noise.noise3d(v.x * 0.8, v.y * 0.8, v.z * 0.8) * 0.18;
    const chip = Math.abs(noise.noise3d(v.x * 1.7 + 7, v.y * 1.7, v.z * 1.7)) * -0.12;
    const jag = (rand() - 0.5) * 0.1;
    v.multiplyScalar(1 + big + chip + jag);
    v.set(v.x * sx, v.y * sy, v.z * sz);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  const faceted = g.toNonIndexed();
  faceted.computeVertexNormals();
  g.dispose();
  return faceted;
}

function mulberry(seed: number) {
  let a = seed * 1013904223;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function SaltRocks() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: the page still has its soft glows
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 10);

    const rocks: Rock[] = LAYOUT.map(([x, y, z, s, seed]) => {
      const geometry = rockGeometry(seed);
      // Outline plus the sharper facet edges only (where facets bend by more than 18 degrees).
      const edges = new THREE.EdgesGeometry(geometry, 18);
      const lines = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
      // A barely-there frosted body. It writes depth (drawn first), so it hides the
      // chunk's own back edges: only the front facets and outline show, not a wire cage.
      const fill = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      const body = new THREE.Mesh(geometry, fill);
      body.renderOrder = 0;
      const outline = new THREE.LineSegments(edges, lines);
      outline.renderOrder = 1;
      const group = new THREE.Group();
      group.add(body, outline);
      group.scale.setScalar(s);
      group.position.set(x, y, z);
      const r = mulberry(seed + 99);
      group.rotation.set(r() * Math.PI, r() * Math.PI, r() * Math.PI);
      scene.add(group);
      const axis = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
      return {
        group,
        lines,
        fill,
        depth: z,
        axis,
        speed: 0.05 + r() * 0.07,
        drift: 0.12 + r() * 0.12,
        phase: r() * Math.PI * 2,
        base: group.position.clone(),
      };
    });

    // Cool blue lines on white, pale ice lines on dark; farther chunks are fainter.
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      for (const r of rocks) {
        const near = THREE.MathUtils.clamp(1 + r.depth * 0.18, 0.4, 1);
        r.lines.color.set(dark ? "#BFE0FF" : "#3F78B0");
        r.lines.opacity = (dark ? 0.55 : 0.5) * near;
        r.fill.color.set(dark ? "#9CC8F2" : "#7FB0DE");
        r.fill.opacity = (dark ? 0.06 : 0.08) * near;
      }
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.7 ? 35 : 28;
      camera.updateProjectionMatrix();
    };
    resize();
    addEventListener("resize", resize);

    const q = new THREE.Quaternion();
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      for (const r of rocks) {
        q.setFromAxisAngle(r.axis, r.speed * dt);
        r.group.quaternion.premultiply(q);
        r.group.position.y = r.base.y + Math.sin(t * r.drift + r.phase) * 0.18;
        r.group.position.x = r.base.x + Math.cos(t * r.drift * 0.7 + r.phase) * 0.1;
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };

    if (reduceMotion) {
      renderer.render(scene, camera);
    } else {
      frame = requestAnimationFrame(tick);
    }
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduceMotion) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      for (const r of rocks) {
        r.group.traverse((o) => {
          if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose();
        });
        r.lines.dispose();
        r.fill.dispose();
      }
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="absolute inset-0 [&>canvas]:size-full" aria-hidden />;
}
