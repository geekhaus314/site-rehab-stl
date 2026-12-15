<script lang="ts">
  import { onMount } from "svelte";

  let canvas: HTMLCanvasElement;
  let reduced = false;

  onMount(() => {
    reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !canvas) return;

    let frame = 0;
    let renderer: any, scene: any, camera: any, mesh: any;
    let disposed = false;

    (async () => {
      const THREE = await import("three");
      const w = canvas.clientWidth || 600;
      const h = canvas.clientHeight || 400;

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
      camera.position.z = 4.2;

      const geo = new THREE.IcosahedronGeometry(1.35, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x00d4aa,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);

      const ambient = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambient);

      const animate = () => {
        if (disposed) return;
        frame = requestAnimationFrame(animate);
        mesh.rotation.x += 0.003;
        mesh.rotation.y += 0.005;
        renderer.render(scene, camera);
      };
      animate();

      const onResize = () => {
        const nw = canvas.clientWidth;
        const nh = canvas.clientHeight;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      };
      window.addEventListener("resize", onResize);

      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", onResize);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
      };
    })();
  });
</script>

<div class="three-wrap" aria-hidden="true">
  <canvas bind:this={canvas}></canvas>
</div>

<style>
  .three-wrap {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.7;
  }
  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
</style>
