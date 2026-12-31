<script lang="ts">
  const themes = [
    { id: "nocturne", label: "Nocturne" },
    { id: "matrix", label: "Matrix" },
    { id: "cyan", label: "Cyan Field" },
    { id: "paper", label: "Paper" },
    { id: "blueprint", label: "Blueprint" },
    { id: "locker", label: "Locker" },
  ];

  let current = $state("nocturne");

  function apply(id: string) {
    const engine = (window as Window & { ThemeEngine?: { setTheme: (name: string) => void } }).ThemeEngine;
    engine?.setTheme(id);
    current = id;
  }

  $effect(() => {
    current = document.documentElement.getAttribute("data-theme") || "nocturne";
    const observer = new MutationObserver(() => {
      current = document.documentElement.getAttribute("data-theme") || "nocturne";
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  });
</script>

<div class="theme-chips" role="group" aria-label="Visual theme">
  {#each themes as theme}
    <button
      type="button"
      data-theme-set={theme.id}
      aria-pressed={current === theme.id}
      onclick={() => apply(theme.id)}
    >
      {theme.label}
    </button>
  {/each}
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
