<script lang="ts">
  import { formatPrice, tiers } from "../lib/tiers";
  import { THEME_ALIASES, THEME_IDS, resolveThemeId } from "../lib/themes";

  const themeList = THEME_IDS.join(" ");
  const themeUsage = THEME_IDS.join("|");

  type Line = { text: string; kind: "out" | "ok" | "err" | "in" };

  const BOOT: Line[] = [
    { text: 'Web Rehab terminal. Type help for commands.', kind: "out" },
    { text: "checkup <url> runs the real homepage report.", kind: "ok" },
  ];

  let history = $state<Line[]>([...BOOT]);
  let input = $state("");
  let busy = $state(false);

  function emit(lines: Line[]) {
    history = [...history, ...lines];
  }

  async function run(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed || busy) return;
    emit([{ text: `rehab$ ${trimmed}`, kind: "in" }]);
    const [cmd, ...args] = trimmed.split(/\s+/);
    const name = cmd.toLowerCase();

    if (name === "clear") {
      history = [...BOOT];
      return;
    }
    if (name === "help") {
      emit([
        { text: "help          list commands", kind: "out" },
        { text: "checkup <url> run the instant homepage report", kind: "out" },
        { text: "rates         posted repair rates", kind: "out" },
        { text: "call          phone and email", kind: "out" },
        { text: `theme <name>  ${themeList}`, kind: "out" },
        { text: "hint          there are hidden messages", kind: "out" },
        { text: "clear         reset the console", kind: "out" },
      ]);
      return;
    }
    if (name === "rates") {
      emit(tiers.map((tier) => ({ text: `${tier.name}: ${formatPrice(tier.price)}, ${tier.turnaround}`, kind: "out" as const })));
      return;
    }
    if (name === "call") {
      emit([
        { text: "(636) 448-3574", kind: "ok" },
        { text: "hello@webrehabstl.com", kind: "out" },
      ]);
      return;
    }
    if (name === "hint") {
      emit([
        { text: "There are hidden messages on this site.", kind: "out" },
        { text: "Start at /hive/hunt", kind: "ok" },
      ]);
      return;
    }
    if (name === "theme") {
      const requested = (args[0] || "").toLowerCase();
      const next = resolveThemeId(requested);
      const known = THEME_IDS.includes(requested as (typeof THEME_IDS)[number]) || requested in THEME_ALIASES;
      const engine = (window as Window & { ThemeEngine?: { setTheme: (theme: string) => string } }).ThemeEngine;
      if (!known || !engine) {
        emit([{ text: `Usage: theme <${themeUsage}>`, kind: "err" }]);
        return;
      }
      engine.setTheme(next);
      emit([{ text: `Theme loaded: ${next}`, kind: "ok" }]);
      return;
    }
    if (name === "checkup") {
      const url = args.join(" ").trim();
      if (!url) {
        emit([{ text: "Usage: checkup <url>", kind: "err" }]);
        return;
      }
      busy = true;
      emit([{ text: `Checking ${url}`, kind: "out" }]);
      window.dispatchEvent(new CustomEvent("webrehab:checkup", { detail: { url } }));
      document.getElementById("checkup")?.scrollIntoView({ behavior: "smooth", block: "start" });
      try {
        const response = await fetch("/api/checkup/scan", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ website: url }),
        });
        const body = (await response.json().catch(() => null)) as { summary?: string; error?: string; findings?: { label: string }[] } | null;
        if (!response.ok) {
          emit([{ text: body?.error || "The instant check could not finish.", kind: "err" }]);
        } else {
          emit([{ text: body?.summary || "Report ready below.", kind: "ok" }]);
          for (const finding of (body?.findings || []).slice(0, 4)) {
            emit([{ text: finding.label, kind: "out" }]);
          }
        }
      } catch {
        emit([{ text: "The instant check could not finish. The checkup form is on this page.", kind: "err" }]);
      } finally {
        busy = false;
      }
      return;
    }
    emit([{ text: `command not found: ${trimmed}. Try help.`, kind: "err" }]);
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      const value = input;
      input = "";
      void run(value);
    }
  }
</script>

<div class="terminal">
  <div class="terminal-bar">
    <span>rehab@stl</span>
  </div>
  <div class="cli" aria-live="polite">
    {#each history as line}
      <div class={line.kind}>{line.text}</div>
    {/each}
  </div>
  <label class="prompt">
    <span>rehab$</span>
    <input
      bind:value={input}
      onkeydown={onKey}
      type="text"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      aria-label="Terminal input"
      disabled={busy}
    />
  </label>
</div>

<style>
  .terminal {
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
  }
  .terminal-bar {
    border-bottom: 1px solid var(--border-subtle);
    padding: 0.55rem 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.85rem;
    letter-spacing: 0;
    text-transform: none;
    color: var(--text-muted);
  }
  .cli {
    min-height: 12rem;
    max-height: 18rem;
    overflow: auto;
    padding: 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.82rem;
    line-height: 1.45;
  }
  .ok { color: var(--signal-text); }
  .err { color: var(--signal-text); }
  .in { color: var(--text); }
  .prompt {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.5rem;
    align-items: center;
    border-top: 1px solid var(--border-subtle);
    padding: 0.55rem 0.75rem;
    font-family: var(--font-mono);
  }
  input {
    width: 100%;
    min-height: 44px;
    border: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
  }
</style>
