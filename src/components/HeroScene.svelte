<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  let canvas: HTMLCanvasElement;
  let frame = 0;
  let renderer: any;
  let scene: any;
  let camera: any;
  let mesh: any;
  let reduced = false;

  onMount(async () => {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const THREE = await import('three');

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.2;

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    const geo = new THREE.IcosahedronGeometry(1.35, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00d4aa,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      frame = requestAnimationFrame(tick);
      mesh.rotation.x += 0.0025;
      mesh.rotation.y += 0.0035;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  });

  onDestroy(() => {
    if (frame) cancelAnimationFrame(frame);
  });
</script>

<div class="hero-scene" aria-hidden="true">
  {#if !reduced}
    <canvas bind:this={canvas}></canvas>
  {/if}
</div>

<style>
  .hero-scene {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    opacity: 0.7;
  }

  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }

  @media (max-width: 720px) {
    .hero-scene {
      opacity: 0.4;
    }
  }
</style>
