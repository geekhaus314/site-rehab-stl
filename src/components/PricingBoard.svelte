<script lang="ts">
  import { formatPrice, isTierId, tiers, type TierId } from "../lib/tiers";

  let filter = $state<"all" | TierId>("all");
  let openId = $state<TierId | "">("");

  function readUrl() {
    const requested = new URLSearchParams(window.location.search).get("tier");
    if (isTierId(requested)) {
      filter = requested;
      openId = requested;
    }
  }

  function setFilter(next: "all" | TierId) {
    filter = next;
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("tier");
    else url.searchParams.set("tier", next);
    history.replaceState({}, "", url);
  }

  function toggle(id: TierId) {
    openId = openId === id ? "" : id;
  }

  function onFilterKey(event: KeyboardEvent, index: number) {
    const keys = ["all", ...tiers.map((tier) => tier.id)] as Array<"all" | TierId>;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = keys[(index + delta + keys.length) % keys.length];
    setFilter(next);
    const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-tier-filter]")];
    buttons[(index + delta + buttons.length) % buttons.length]?.focus();
  }

  $effect(() => {
    readUrl();
  });

  const visible = $derived(filter === "all" ? tiers : tiers.filter((tier) => tier.id === filter));
</script>

<section class="pricing wrap" id="pricing" aria-labelledby="pricing-heading">
  <p class="page-kicker">Rate sheet / four jobs only</p>
  <h2 id="pricing-heading">Flat rates. Days on the ticket.</h2>
  <p class="lede">
    Four jobs I take as written work orders. The price is the price unless the site needs a different scope, and I say that before I start.
  </p>

  <div class="filters" role="toolbar" aria-label="Filter rates">
    <button type="button" data-tier-filter aria-pressed={filter === "all"} onclick={() => setFilter("all")} onkeydown={(event) => onFilterKey(event, 0)}>All jobs</button>
    {#each tiers as tier, index}
      <button
        type="button"
        data-tier-filter
        aria-pressed={filter === tier.id}
        onclick={() => setFilter(tier.id)}
        onkeydown={(event) => onFilterKey(event, index + 1)}
      >
        {tier.name}
      </button>
    {/each}
  </div>

  <div class="rate-table" aria-live="polite">
    {#each visible as tier}
      <article class="rate-row" id={tier.id}>
        <div>
          <h3>{tier.name}</h3>
          {#if tier.callout}<p class="callout">{tier.callout}</p>{/if}
          <p>{tier.summary}</p>
          <button
            type="button"
            class="inspect"
            aria-expanded={openId === tier.id}
            aria-controls={`scope-${tier.id}`}
            onclick={() => toggle(tier.id)}
          >
            {openId === tier.id ? "Hide the scope" : "Read the scope"}
          </button>
          {#if openId === tier.id}
            <ul id={`scope-${tier.id}`}>
              {#each tier.scope as item}
                <li>{item}</li>
              {/each}
            </ul>
          {/if}
        </div>
        <p class="tabular">{tier.turnaround}</p>
        <p class="price">{formatPrice(tier.price)}</p>
        <p><a class="btn btn-ghost" href={`/contact?tier=${tier.id}`}>Request {tier.name}</a></p>
      </article>
    {/each}
  </div>
</section>

<style>
  .pricing { padding: 2.2rem 0 1rem; }
  .filters { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 1rem 0; }
  .filters button, .inspect {
    min-height: 44px;
    padding: 0.45rem 0.7rem;
    border: 1px solid var(--border-strong);
    border-radius: 2px;
    background: var(--bg-surface);
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }
  .filters button[aria-pressed="true"] {
    background: var(--signal);
    border-color: var(--signal);
    color: var(--signal-ink);
  }
  .rate-row {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) 7.5rem 6.5rem minmax(10rem, 0.7fr);
    gap: 1rem;
    padding: 1.1rem 0;
    border-top: 1px solid var(--border-subtle);
  }
  .rate-row h3 { margin: 0 0 0.35rem; font-size: 1.35rem; }
  .rate-row p, .rate-row li { color: var(--text-muted); }
  .callout { font-family: var(--font-mono); color: var(--signal-text); }
  .price, .tabular { font-family: var(--font-mono); font-variant-numeric: tabular-nums; color: var(--text); }
  @media (max-width: 768px) {
    .rate-row { grid-template-columns: 1fr 1fr; }
    .rate-row > div, .rate-row > p:last-child { grid-column: 1 / -1; }
  }
  @media (min-width: 1024px) {
    .rate-row { grid-template-columns: minmax(0, 1.7fr) 8rem 7rem minmax(11rem, 0.7fr); }
  }
</style>
