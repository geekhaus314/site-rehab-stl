<script lang="ts">
  import { DEFAULT_THEME, THEME_LIST } from "../lib/themes";

  let current = $state(DEFAULT_THEME);
  let fx = $state("on");

  function engine() {
    return (window as Window & {
      ThemeEngine?: {
        setTheme: (name: string) => void;
        setFx: (state: string) => void;
        getFx: () => string;
      };
    }).ThemeEngine;
  }

  function apply(id: string) {
    engine()?.setTheme(id);
    current = id;
  }

  function toggleFx() {
    const next = fx === "on" ? "off" : "on";
    engine()?.setFx(next);
    fx = next;
  }

  $effect(() => {
    current = document.documentElement.getAttribute("data-theme") || DEFAULT_THEME;
    fx = document.documentElement.getAttribute("data-theme-fx") === "off" ? "off" : "on";
    const observer = new MutationObserver(() => {
      current = document.documentElement.getAttribute("data-theme") || DEFAULT_THEME;
      fx = document.documentElement.getAttribute("data-theme-fx") === "off" ? "off" : "on";
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-theme-fx"],
    });
    return () => observer.disconnect();
  });
</script>

<div class="theme-chips" role="group" aria-label="Visual theme">
  {#each THEME_LIST as theme}
    <button
      type="button"
      data-theme-set={theme.id}
      aria-pressed={current === theme.id}
      onclick={() => apply(theme.id)}
    >
      {theme.label}
    </button>
  {/each}
  <button
    type="button"
    data-theme-fx-toggle
    aria-pressed={fx === "on"}
    onclick={toggleFx}
  >
    {fx === "on" ? "FX: On" : "FX: Off"}
  </button>
</div>

<style>
  .theme-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  button {
    min-height: 36px;
    padding: 0.3rem 0.55rem;
    border: 1px solid var(--border-subtle);
    border-radius: 2px;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-body);
    font-size: 0.85rem;
    letter-spacing: 0;
    text-transform: none;
    cursor: pointer;
    transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  button[aria-pressed="true"],
  button:hover {
    color: var(--text);
    border-color: var(--signal-text);
  }
  button[aria-pressed="true"] {
    background: color-mix(in srgb, var(--signal) 18%, transparent);
  }
  button:focus-visible {
    outline: 2px solid var(--signal-text);
    outline-offset: 2px;
  }
</style>
