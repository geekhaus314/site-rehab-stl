<script lang="ts">
  import { onDestroy, onMount } from "svelte";

  let root: HTMLDivElement;
  let canvas: HTMLCanvasElement | undefined = $state();
  let live = $state(false);
  let active = $state(false);
  let handle: { stop: () => void } | null = null;
  let stopped = false;

  function themeOn() {
    return document.documentElement.getAttribute("data-theme") === "bios";
  }

  function fxOn() {
    return document.documentElement.getAttribute("data-theme-fx") !== "off";
  }

  function allowLive() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.matchMedia("(max-width: 767px)").matches) return false;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return false;
    if (
      typeof nav.deviceMemory === "number" &&
      nav.deviceMemory <= 4 &&
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return false;
    }
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2"));
  }

  async function sync() {
    active = themeOn();
    const wantLive = active && fxOn() && allowLive();
    if (!wantLive) {
      handle?.stop();
      handle = null;
      live = false;
      return;
    }
    if (handle || stopped) return;
    live = true;
    await Promise.resolve();
    if (!canvas || stopped || handle) return;
    try {
      const mod = await import("../lib/bios-field");
      if (stopped || !themeOn() || !fxOn()) {
        live = false;
        return;
      }
      handle = mod.startBiosField(canvas);
    } catch {
      live = false;
    }
  }

  onMount(() => {
    const observer = new MutationObserver(() => {
      void sync();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-theme-fx"],
    });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      void sync();
    };
    motion.addEventListener("change", onMotion);
    void sync();
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotion);
    };
  });

  onDestroy(() => {
    stopped = true;
    handle?.stop();
    handle = null;
  });
</script>

<div class="bios-backdrop" class:is-active={active} bind:this={root} aria-hidden="true">
  <!-- deslop-ignore-file 24 -- static cube-and-speck still for reduced motion, FX off, and no WebGL2 -->
  <svg class="bios-still" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
    <rect width="640" height="360" fill="#05070c"></rect>
    <g fill="none" stroke="#8eb6d4" stroke-opacity="0.38">
      <path d="M78 292 118 268 158 292 118 316Z"></path>
      <path d="M78 268 118 244 158 268 118 292Z"></path>
      <path d="M78 244 118 220 158 244 118 268Z"></path>
      <path d="M78 220 118 196 158 220 118 244Z"></path>
      <path d="M214 300 250 280 286 300 250 320Z"></path>
      <path d="M214 280 250 260 286 280 250 300Z"></path>
      <path d="M214 260 250 240 286 260 250 280Z"></path>
      <path d="M338 308 382 282 426 308 382 334Z"></path>
      <path d="M338 282 382 256 426 282 382 308Z"></path>
      <path d="M338 256 382 230 426 256 382 282Z"></path>
      <path d="M338 230 382 204 426 230 382 256Z"></path>
      <path d="M338 204 382 178 426 204 382 230Z"></path>
      <path d="M470 296 506 276 542 296 506 316Z"></path>
      <path d="M470 276 506 256 542 276 506 296Z"></path>
      <path d="M470 256 506 236 542 256 506 276Z"></path>
    </g>
    <g fill="#c5d8e8" fill-opacity="0.45">
      <circle cx="96" cy="88" r="1.4"></circle>
      <circle cx="168" cy="132" r="1.1"></circle>
      <circle cx="248" cy="74" r="1.3"></circle>
      <circle cx="312" cy="118" r="1"></circle>
      <circle cx="402" cy="92" r="1.5"></circle>
      <circle cx="488" cy="140" r="1.2"></circle>
      <circle cx="556" cy="80" r="1.1"></circle>
      <circle cx="140" cy="168" r="1"></circle>
    </g>
  </svg>
  {#if live}
    <canvas bind:this={canvas} aria-hidden="true"></canvas>
  {/if}
</div>

<style>
  .bios-backdrop {
    display: none;
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }
  .bios-backdrop.is-active {
    display: block;
  }
  .bios-still,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
  canvas {
    background: transparent;
  }
  .bios-backdrop:has(canvas) .bios-still {
    opacity: 0;
  }
</style>
