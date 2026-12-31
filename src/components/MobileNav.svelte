<script lang="ts">
  let open = $state(false);
  let panel: HTMLElement | undefined = $state();
  let button: HTMLButtonElement | undefined = $state();

  function close() {
    open = false;
    button?.focus();
  }

  function onKey(event: KeyboardEvent) {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab" || !panel) return;
    const nodes = [...panel.querySelectorAll<HTMLElement>("a, button")];
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  $effect(() => {
    if (!open) return;
    const first = panel?.querySelector<HTMLElement>("a, button");
    first?.focus();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
</script>

<div class="mobile-nav">
  <button
    class="menu-btn"
    type="button"
    bind:this={button}
    aria-expanded={open}
    aria-controls="site-drawer"
    onclick={() => (open = !open)}
  >
    {open ? "Close menu" : "Open menu"}
  </button>

  {#if open}
    <div class="drawer-scrim" onclick={close} aria-hidden="true"></div>
    <nav class="drawer" id="site-drawer" bind:this={panel} aria-label="Site">
      <a href="/services" onclick={close}>Services</a>
      <a href="/work" onclick={close}>Work</a>
      <a href="/about" onclick={close}>About</a>
      <a href="/trust" onclick={close}>Trust</a>
      <a href="/contact" onclick={close}>Contact</a>
      <a href="/#checkup" onclick={close}>Checkup</a>
      <a href="/hive/hunt" onclick={close}>Hidden messages</a>
      <a class="phone" href="tel:+16364483574">(636) 448-3574</a>
    </nav>
  {/if}
</div>

<style>
  .mobile-nav {
    display: none;
  }

  .menu-btn {
    min-height: 44px;
    min-width: 44px;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--border-strong);
    border-radius: 2px;
    background: var(--bg-surface);
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }

  .drawer-scrim {
    position: fixed;
    inset: 0;
    background: color-mix(in srgb, var(--bg-canvas) 72%, transparent);
    z-index: 80;
  }

  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 90;
    width: min(20rem, 100%);
    height: 100%;
    display: grid;
    align-content: start;
    gap: 0.2rem;
    padding: 4.5rem 1.1rem 1.5rem;
    background: var(--bg-surface);
    border-left: 1px solid var(--border-strong);
  }

  .drawer a {
    min-height: 44px;
    display: flex;
    align-items: center;
    color: var(--text);
    text-decoration: none;
    border-bottom: 1px solid var(--border-subtle);
    font-family: var(--font-display);
    font-size: 1.35rem;
  }

  .drawer .phone {
    font-family: var(--font-mono);
    font-size: 1rem;
    color: var(--signal-text);
  }

  @media (max-width: 768px) {
    .mobile-nav {
      display: block;
    }
  }
</style>
