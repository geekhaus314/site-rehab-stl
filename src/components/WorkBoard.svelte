<script lang="ts">
  import { studio } from "../lib/studio-data";

  const projects = studio.projects.map((project, index) => ({
    ...project,
    kind: project.body.includes("My mother") ? "family" : "client",
  }));

  let filter = $state<"all" | "family" | "client">("all");
  let open = $state("");

  function readUrl() {
    const kind = new URLSearchParams(window.location.search).get("kind");
    if (kind === "family" || kind === "client" || kind === "all") filter = kind;
  }

  function setFilter(next: "all" | "family" | "client") {
    filter = next;
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("kind");
    else url.searchParams.set("kind", next);
    history.replaceState({}, "", url);
  }

  $effect(() => {
    readUrl();
  });

  const visible = $derived(filter === "all" ? projects : projects.filter((project) => project.kind === filter));
</script>

<div class="filters" role="toolbar" aria-label="Filter work">
  <button type="button" aria-pressed={filter === "all"} onclick={() => setFilter("all")}>All</button>
  <button type="button" aria-pressed={filter === "family"} onclick={() => setFilter("family")}>Family work</button>
  <button type="button" aria-pressed={filter === "client"} onclick={() => setFilter("client")}>Other live sites</button>
</div>

<div aria-live="polite">
  {#each visible as project}
    <article class="work-row">
      <div class="shots">
        {#each project.shots as shot}
          <!-- MEDIA_SOURCE: /shots/{shot.name}.webp | LICENSE: owner project capture | CREATOR: Web Rehab STL -->
          <img src={`/shots/${shot.name}.webp`} alt={shot.alt} width="1000" height="625" loading="lazy" />
        {/each}
      </div>
      <div>
        <h2>{project.title}</h2>
        <button type="button" aria-expanded={open === project.title} onclick={() => (open = open === project.title ? "" : project.title)}>
          {open === project.title ? "Hide the notes" : "Read the notes"}
        </button>
        {#if open === project.title}
          <p>{project.body}</p>
        {/if}
        <p><a href={project.url} target="_blank" rel="noreferrer">{project.link}</a></p>
      </div>
    </article>
  {/each}
</div>

<style>
  .filters { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 1rem 0; }
  .filters button, .work-row button {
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
    color: var(--signal-ink);
    border-color: var(--signal);
  }
  .work-row {
    display: grid;
    gap: 1.25rem;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    padding: 1.4rem 0;
    border-bottom: 1px solid var(--border-subtle);
  }
  .shots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
  .shots img { width: 100%; height: auto; border: 1px solid var(--border-subtle); }
  h2 { font-size: 1.7rem; }
  @media (max-width: 768px) {
    .work-row, .shots { grid-template-columns: 1fr; }
  }
</style>
