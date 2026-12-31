<script lang="ts">
  import { formatPrice, tiers, type TierId } from "../lib/tiers";

  const needs = [
    { id: "phone", label: "Hard to use on a phone", tier: "mobile-fix" as TierId },
    { id: "speed", label: "Slow, or titles are missing", tier: "speed-seo" as TierId },
    { id: "book", label: "Cannot book or send a request", tier: "booking-capture" as TierId },
    { id: "rebuild", label: "Past repair", tier: "rebuild-lite" as TierId },
  ];

  let selected = $state<string[]>([]);

  function syncFromUrl() {
    const raw = new URLSearchParams(window.location.search).get("need");
    selected = raw ? raw.split(",").filter((id) => needs.some((item) => item.id === id)) : [];
  }

  function writeUrl(next: string[]) {
    const url = new URL(window.location.href);
    if (next.length) url.searchParams.set("need", next.join(","));
    else url.searchParams.delete("need");
    history.replaceState({}, "", url);
  }

  function toggle(id: string) {
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    selected = next;
    writeUrl(next);
  }

  $effect(() => {
    syncFromUrl();
  });

  const chosen = $derived(
    needs.filter((item) => selected.includes(item.id)).map((item) => item.tier),
  );

  const result = $derived.by(() => {
    if (!chosen.length) return null;
    if (chosen.includes("rebuild-lite")) return tiers.find((tier) => tier.id === "rebuild-lite") ?? null;
    if (chosen.includes("booking-capture")) return tiers.find((tier) => tier.id === "booking-capture") ?? null;
    if (chosen.includes("speed-seo")) return tiers.find((tier) => tier.id === "speed-seo") ?? null;
    return tiers.find((tier) => tier.id === "mobile-fix") ?? null;
  });
</script>

<section class="estimator" aria-labelledby="estimator-heading">
  <p class="page-kicker">Scope slip</p>
  <h2 id="estimator-heading">Mark what is broken. The rate updates.</h2>
  <p class="lede">This uses only the four posted rates. It is a starting ticket, not a quote.</p>

  <div class="need-list" role="group" aria-label="What is broken">
    {#each needs as item}
      <button
        type="button"
        class="need"
        aria-pressed={selected.includes(item.id)}
        onclick={() => toggle(item.id)}
      >
        {item.label}
      </button>
    {/each}
  </div>

  <div class="out" aria-live="polite">
    {#if result}
      <p class="page-kicker">Starting ticket</p>
      <p class="result-name">{result.name}</p>
      {#if result.callout}<p class="callout">{result.callout}</p>{/if}
      <p><span class="tabular">{result.turnaround}</span> · <span class="price">{formatPrice(result.price)}</span></p>
      <p><a class="btn btn-primary" href={`/contact?tier=${result.id}`}>Request {result.name}</a></p>
    {:else}
      <p>Pick at least one line. The ticket stays blank until you do.</p>
    {/if}
  </div>
</section>

<style>
  .estimator {
    padding: 1.5rem 0 0.5rem;
  }

  .need-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    margin: 1rem 0;
  }

  .need {
    min-height: 44px;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--border-strong);
    border-radius: 2px;
    background: var(--bg-surface);
    color: var(--text);
    font: inherit;
    cursor: pointer;
    transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .need[aria-pressed="true"] {
    background: var(--signal);
    border-color: var(--signal);
    color: var(--signal-ink);
  }

  .out {
    border-top: 1px solid var(--border-strong);
    padding-top: 0.9rem;
  }

  .result-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.45rem;
    letter-spacing: -0.03em;
  }

  .callout {
    margin: 0.25rem 0;
    font-family: var(--font-mono);
    color: var(--signal-text);
  }
</style>
