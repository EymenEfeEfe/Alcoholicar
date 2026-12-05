import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Drop a model at public/models/device.glb to replace the built-in stylized device. */
const MODEL_URL = '/models/device.glb';

/**
 * Stylized AlcoholiCar breath module for the hero.
 * Slowly rotates, floats, follows the pointer slightly and pulses its sensor ring.
 */
export default function HeroDevice3D({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: the triangle and type still carry the hero
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.6, 9);

    // Lights: soft key, cool fill, warm rim from behind (matches the orange triangle)
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 5, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x9fb4ff, 0.5);
    fill.position.set(-5, 1, 3);
    scene.add(fill);
    const rim = new THREE.PointLight(0xf26b1d, 40, 20);
    rim.position.set(0, 1.5, -3);
    scene.add(rim);

    const device = new THREE.Group();
    scene.add(device);

    // Body
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.55, metalness: 0.35 });
    const body = new THREE.Mesh(new RoundedBoxGeometry(3.2, 2.2, 0.9, 6, 0.22), bodyMat);
    device.add(body);

    // Front bezel plate
    const bezel = new THREE.Mesh(
      new RoundedBoxGeometry(3.0, 2.0, 0.06, 4, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 0.35, metalness: 0.6 })
    );
    bezel.position.z = 0.45;
    device.add(bezel);

    // Glowing sensor ring
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xf26b1d, emissive: 0xf26b1d, emissiveIntensity: 2.2, roughness: 0.3 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 24, 96), ringMat);
    ring.position.set(-0.55, 0, 0.5);
    device.add(ring);

    // Mesh grill inside the ring
    const grillCanvas = document.createElement('canvas');
    grillCanvas.width = grillCanvas.height = 128;
    const g = grillCanvas.getContext('2d')!;
    g.fillStyle = '#2a2b2f';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#0c0c0e';
    for (let y = 4; y < 128; y += 8) for (let x = (y / 8) % 2 ? 8 : 4; x < 128; x += 8) {
      g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill();
    }
    const grillTex = new THREE.CanvasTexture(grillCanvas);
    grillTex.colorSpace = THREE.SRGBColorSpace;
    const grill = new THREE.Mesh(
      new THREE.CircleGeometry(0.54, 64),
      new THREE.MeshStandardMaterial({ map: grillTex, roughness: 0.8, metalness: 0.4 })
    );
    grill.position.set(-0.55, 0, 0.485);
    device.add(grill);

    // Small status display on the right
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 256; screenCanvas.height = 128;
    const sc = screenCanvas.getContext('2d')!;
    sc.fillStyle = '#060607'; sc.fillRect(0, 0, 256, 128);
    sc.fillStyle = '#f26b1d'; sc.font = '600 52px monospace'; sc.fillText('0.00', 22, 74);
    sc.fillStyle = '#74736f'; sc.font = '500 20px monospace'; sc.fillText('BAC %  ·  READY', 24, 108);
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 0.52),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screen.position.set(0.82, 0.32, 0.485);
    device.add(screen);

    // Status LEDs
    const ledGeo = new THREE.SphereGeometry(0.05, 16, 16);
    [[0.45, '#22c55e'], [0.65, '#f26b1d'], [0.85, '#3a3b40']].forEach(([x, c]) => {
      const led = new THREE.Mesh(ledGeo, new THREE.MeshStandardMaterial({ color: c as string, emissive: c as string, emissiveIntensity: c === '#3a3b40' ? 0 : 1.5 }));
      led.position.set(x as number, -0.35, 0.49);
      device.add(led);
    });

    // Side USB-C port and cable stub
    const port = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.14, 0.4, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.9 })
    );
    port.position.set(1.6, -0.3, 0);
    device.add(port);
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.7 })
    );
    cable.rotation.z = Math.PI / 2;
    cable.position.set(2.3, -0.3, 0);
    device.add(cable);

    device.rotation.set(0.22, -0.55, 0);

    // Swap in a real model if one is provided; keep the built-in device otherwise
    let disposed = false;
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        const scale = 3.4 / Math.max(size.x, size.y, size.z);
        const holder = new THREE.Group();
        holder.add(model);
        holder.scale.setScalar(scale);
        while (device.children.length) device.remove(device.children[0]);
        device.add(holder);
      },
      undefined,
      () => { /* no model file: keep the built-in device */ }
    );

    // Sizing
    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.9 ? 15 : w / h < 1.6 ? 11 : 9.5;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    // Pointer parallax
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.5;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.3;
    };
    window.addEventListener('pointermove', onMove);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(mount);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      if (!reduced) {
        device.rotation.y += ((-0.55 + Math.sin(t * 0.35) * 0.3 + target.x) - device.rotation.y) * 0.04;
        device.rotation.x += ((0.22 + target.y) - device.rotation.x) * 0.04;
        device.position.y = Math.sin(t * 1.1) * 0.08;
        ringMat.emissiveIntensity = 1.8 + Math.sin(t * 2.4) * 0.6;
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      grillTex.dispose();
      screenTex.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
