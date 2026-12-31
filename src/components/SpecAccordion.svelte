<script lang="ts">
  type Item = { id: string; title: string; body: string };
  let { items, label = "Details" }: { items: Item[]; label?: string } = $props();
  let openId = $state(items[0]?.id ?? "");

  function toggle(id: string) {
    openId = openId === id ? "" : id;
  }

  function onKey(event: KeyboardEvent, index: number) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-acc]")];
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;
    buttons[(next + buttons.length) % buttons.length]?.focus();
  }
</script>

<div class="acc" aria-label={label}>
  {#each items as item, index}
    <div class="acc-item">
      <h3>
        <button
          type="button"
          data-acc
          aria-expanded={openId === item.id}
          aria-controls={`panel-${item.id}`}
          id={`acc-${item.id}`}
          onclick={() => toggle(item.id)}
          onkeydown={(event) => onKey(event, index)}
        >
          {item.title}
        </button>
      </h3>
      {#if openId === item.id}
        <div class="panel" id={`panel-${item.id}`} role="region" aria-labelledby={`acc-${item.id}`}>
          <p>{item.body}</p>
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .acc { border-top: 1px solid var(--border-strong); }
  .acc-item { border-bottom: 1px solid var(--border-subtle); }
  h3 { margin: 0; font-size: 1.3rem; }
  button {
    width: 100%;
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.7rem 0;
    border: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
    font-family: var(--font-display);
    font-size: 1.3rem;
    letter-spacing: -0.03em;
    text-align: left;
    cursor: pointer;
  }
  .panel p { margin: 0 0 0.9rem; color: var(--text-muted); }
</style>
