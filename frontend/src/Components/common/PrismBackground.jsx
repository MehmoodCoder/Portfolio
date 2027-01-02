import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight Three.js infinite geometric wireframe background
 * paired with a smooth, clearly visible mouse-following radial spotlight.
 * Respects `prefers-reduced-motion` and never intercepts pointer events.
 */
export function PrismBackground() {
  const canvasHostRef = useRef(null);
  const spotlightRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const host = canvasHostRef.current;
    const spotlight = spotlightRef.current;

    // 1. Smooth mouse-following spotlight glow
    let spotRaf = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;
    let curX = targetX;
    let curY = targetY;

    const renderSpot = () => {
      if (!spotlight) return;
      spotlight.style.background = `radial-gradient(640px circle at ${curX.toFixed(1)}px ${curY.toFixed(1)}px, rgba(34, 211, 238, 0.16), rgba(59, 130, 246, 0.09) 34%, rgba(139, 92, 246, 0.04) 56%, transparent 74%)`;
    };

    const tickSpot = () => {
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;
      renderSpot();
      if (Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5) {
        spotRaf = window.requestAnimationFrame(tickSpot);
      } else {
        spotRaf = 0;
      }
    };

    const onPointerMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!prefersReduced && !spotRaf) {
        spotRaf = window.requestAnimationFrame(tickSpot);
      } else if (prefersReduced) {
        curX = targetX;
        curY = targetY;
        renderSpot();
      }
    };

    renderSpot();
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // 2. Three.js infinite geometric wireframe
    let cleanupThree = () => {};
    if (host) {
      try {
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050713, 0.032);

        const width = window.innerWidth;
        const height = window.innerHeight;
        const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
        camera.position.set(0, 2.2, 16);

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        host.appendChild(renderer.domElement);

        // Two opposing infinite wireframe grid planes (floor + ceiling depth)
        const floorGeo = new THREE.PlaneGeometry(120, 120, 32, 32);
        const floorMat = new THREE.MeshBasicMaterial({
          color: 0x3b82f6,
          wireframe: true,
          transparent: true,
          opacity: 0.11,
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -6;
        scene.add(floor);

        // Subtle floating geometric wireframe polyhedra
        const group = new THREE.Group();
        const shapes = [
          {
            geo: new THREE.IcosahedronGeometry(3.2, 1),
            color: 0x22d3ee,
            opacity: 0.14,
            pos: [-9.5, 4.2, -10],
            rx: 0.0022,
            ry: 0.0031,
          },
          {
            geo: new THREE.OctahedronGeometry(2.8, 0),
            color: 0x8b5cf6,
            opacity: 0.16,
            pos: [10, 3.6, -12],
            rx: -0.0018,
            ry: 0.0027,
          },
          {
            geo: new THREE.TorusKnotGeometry(2.1, 0.48, 64, 8),
            color: 0x4f46e5,
            opacity: 0.1,
            pos: [0.5, 5.5, -20],
            rx: 0.0015,
            ry: -0.0021,
          },
        ];

        const meshes = shapes.map((cfg) => {
          const mat = new THREE.MeshBasicMaterial({
            color: cfg.color,
            wireframe: true,
            transparent: true,
            opacity: cfg.opacity,
          });
          const mesh = new THREE.Mesh(cfg.geo, mat);
          mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
          group.add(mesh);
          return { mesh, rx: cfg.rx, ry: cfg.ry, mat, geo: cfg.geo };
        });
        scene.add(group);

        let mouseNormX = 0;
        let mouseNormY = 0;
        const onCamMove = (e) => {
          mouseNormX = (e.clientX / window.innerWidth) * 2 - 1;
          mouseNormY = (e.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener("pointermove", onCamMove, { passive: true });

        const onResize = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        let animId = 0;
        const spacing = 120 / 32;

        const animate = () => {
          floor.position.z = (floor.position.z + 0.055) % spacing;

          for (const item of meshes) {
            item.mesh.rotation.x += item.rx;
            item.mesh.rotation.y += item.ry;
          }

          camera.position.x += (mouseNormX * 1.6 - camera.position.x) * 0.03;
          camera.position.y += (2.2 - mouseNormY * 0.8 - camera.position.y) * 0.03;
          camera.lookAt(0, 0.5, -14);

          renderer.render(scene, camera);
          animId = window.requestAnimationFrame(animate);
        };

        renderer.render(scene, camera);
        if (!prefersReduced) {
          animId = window.requestAnimationFrame(animate);
        }

        cleanupThree = () => {
          if (animId) window.cancelAnimationFrame(animId);
          window.removeEventListener("resize", onResize);
          window.removeEventListener("pointermove", onCamMove);
          floorGeo.dispose();
          floorMat.dispose();
          for (const item of meshes) {
            item.geo.dispose();
            item.mat.dispose();
          }
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Fallback gracefully to the CSS gradient backdrop if WebGL is unavailable
      }
    }

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (spotRaf) window.cancelAnimationFrame(spotRaf);
      cleanupThree();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050713]"
    >
      {/* Subtle deep ambient washes */}
      <div className="absolute -left-24 -top-24 h-[440px] w-[440px] rounded-full bg-blue-600/12 blur-[120px]" />
      <div className="absolute -right-24 top-1/4 h-[380px] w-[380px] rounded-full bg-cyan-400/10 blur-[120px]" />
      <div className="absolute bottom-[-120px] left-1/3 h-[440px] w-[440px] rounded-full bg-violet-600/12 blur-[130px]" />

      {/* Three.js wireframe canvas */}
      <div ref={canvasHostRef} className="absolute inset-0 opacity-90" />

      {/* Clearly visible mouse-following radial spotlight */}
      <div
        ref={spotlightRef}
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(640px circle at 50% 30%, rgba(34, 211, 238, 0.14), rgba(59, 130, 246, 0.08) 34%, transparent 74%)",
        }}
      />

      {/* Soft vignette edge polish */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(5,7,19,0.72)_100%)]" />
    </div>
  );
}

export default PrismBackground;
