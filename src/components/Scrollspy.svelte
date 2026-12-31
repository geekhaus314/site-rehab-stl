<script lang="ts">
  let active = $state("");

  $effect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-spy]")];
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target instanceof HTMLElement) {
          active = visible.target.dataset.spy || visible.target.id;
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  });
</script>

{#if active}
  <p class="spy" aria-live="polite">Now reading: {active}</p>
{/if}

<style>
  .spy {
    position: sticky;
    top: 4.6rem;
    z-index: 20;
    margin: 0;
    padding: 0.35rem 0;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--text-muted);
    background: var(--bg-canvas);
    border-bottom: 1px solid var(--border-subtle);
  }
</style>
