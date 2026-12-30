<script lang="ts">
  type Finding = { label: string; level: string; category?: string };
  type Lead = {
    id: string;
    website: string;
    name?: string | null;
    email: string;
    notes?: string | null;
    status: string;
    createdAt: string;
    score?: number | null;
    clientFindings?: Finding[];
    deepFindings?: Finding[];
  };

  let leads = $state<Lead[]>([]);
  let loading = $state(true);
  let error = $state("");
  let selected = $state<Lead | null>(null);
  let pitch = $state("");
  let pitchSource = $state("");
  let pitchLoading = $state(false);
  let savingStatus = $state(false);

  async function load() {
    loading = true;
    error = "";
    try {
      const res = await fetch("/api/leads");
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Could not load leads.");
      leads = data.leads || [];
      if (selected) {
        selected = leads.find((lead) => lead.id === selected?.id) || selected;
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not load leads.";
      leads = [];
    } finally {
      loading = false;
    }
  }

  async function generatePitch(lead: Lead) {
    selected = lead;
    pitch = "";
    pitchSource = "";
    pitchLoading = true;
    try {
      const res = await fetch("/api/pitch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ leadId: lead.id }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Could not generate a pitch.");
      pitch = data.pitch || "";
      pitchSource = data.source || "";
    } catch (err) {
      pitch = "";
      error = err instanceof Error ? err.message : "Could not generate a pitch.";
    } finally {
      pitchLoading = false;
    }
  }

  async function updateStatus(lead: Lead, status: string) {
    savingStatus = true;
    error = "";
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Could not update status.");
      await load();
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not update status.";
    } finally {
      savingStatus = false;
    }
  }

  function mailtoPitch(lead: Lead) {
    const subject = encodeURIComponent(`Quick look at ${lead.website}`);
    const body = encodeURIComponent(pitch);
    window.open(`mailto:${lead.email}?subject=${subject}&body=${body}`, "_blank");
  }

  function findingsFor(lead: Lead) {
    return [...(lead.deepFindings || []), ...(lead.clientFindings || [])];
  }

  $effect(() => {
    load();
  });
</script>

<section class="dash">
  <div class="toolbar">
    <h1>Inquiries & leads</h1>
    <button type="button" onclick={load}>Refresh</button>
  </div>

  {#if loading}
    <p class="muted">Loading…</p>
  {:else if error}
    <p class="warn">{error}</p>
  {/if}

  <div class="grid">
    <div class="list">
      {#if !leads.length && !loading}
        <p class="muted">No leads yet. Saved checkup submissions will show here.</p>
      {/if}
      {#each leads as lead}
        <button type="button" class={`row${selected?.id === lead.id ? " active" : ""}`} onclick={() => generatePitch(lead)}>
          <strong>{lead.website.replace(/^https?:\/\//, "")}</strong>
          <span>{lead.email}</span>
          <span class="meta">{lead.status} · {new Date(lead.createdAt).toLocaleString()}</span>
        </button>
      {/each}
    </div>

    <div class="detail">
      {#if selected}
        <h2>{selected.website}</h2>
        <p>{selected.name || "—"} · {selected.email}</p>
        {#if selected.notes}<p class="notes">{selected.notes}</p>{/if}
        {#if selected.score != null}<p class="muted">Score {selected.score}/100</p>{/if}

        <label class="status">
          Status
          <select
            value={selected.status}
            disabled={savingStatus}
            onchange={(event) => updateStatus(selected!, (event.currentTarget as HTMLSelectElement).value)}
          >
            <option value="new">new</option>
            <option value="contacted">contacted</option>
            <option value="closed">closed</option>
          </select>
        </label>

        <h3>Findings</h3>
        {#if findingsFor(selected).length}
          <ul class="findings">
            {#each findingsFor(selected) as finding}
              <li class={finding.level}>{finding.label}</li>
            {/each}
          </ul>
        {:else}
          <p class="muted">No findings stored for this lead.</p>
        {/if}

        <h3>Follow-up draft</h3>
        <p class="muted">This draft is for you to review and send yourself. Nothing is emailed automatically.</p>
        {#if pitchLoading}
          <p class="muted">Generating…</p>
        {:else}
          <textarea rows="10" bind:value={pitch}></textarea>
          {#if pitchSource}
            <p class="muted">Draft source: {pitchSource === "ai" ? "Workers AI" : "plain template"}</p>
          {/if}
          <div class="actions">
            <button type="button" onclick={() => mailtoPitch(selected!)} disabled={!pitch}>Open email to send</button>
            <button type="button" class="ghost" onclick={() => generatePitch(selected!)}>Regenerate</button>
          </div>
        {/if}
      {:else}
        <p class="muted">Select a lead to review findings and draft a follow-up.</p>
      {/if}
    </div>
  </div>
</section>

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1rem;
    align-items: center;
    margin-bottom: 1.25rem;
  }
  h1 { margin: 0; font-size: 1.4rem; }
  textarea, button, select {
    font: inherit;
    border-radius: 0.4rem;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--text);
    padding: 0.5rem 0.7rem;
  }
  button { cursor: pointer; background: var(--accent); color: #04120e; border: none; font-weight: 600; }
  button.ghost { background: transparent; color: var(--text); border: 1px solid var(--border); }
  button:disabled { opacity: 0.6; cursor: not-allowed; }
  .muted { color: var(--muted); }
  .warn { color: var(--warn); }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 1rem;
  }
  .list { display: grid; gap: 0.4rem; align-content: start; }
  .row {
    text-align: left;
    display: grid;
    gap: 0.15rem;
    background: var(--panel);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 0.75rem 0.85rem;
  }
  .row.active { border-color: var(--accent); }
  .row span { color: var(--muted); font-size: 0.85rem; }
  .meta { font-size: 0.75rem !important; }
  .detail {
    border: 1px solid var(--border);
    border-radius: 0.6rem;
    padding: 1rem;
    background: var(--panel);
  }
  .detail h2 { margin: 0 0 0.35rem; font-size: 1.1rem; word-break: break-all; }
  .detail h3 { margin: 1rem 0 0.4rem; font-size: 0.9rem; color: var(--muted); }
  .notes { color: var(--muted); font-size: 0.9rem; }
  .status { display: grid; gap: 0.35rem; margin: 0.8rem 0; font-size: 0.85rem; color: var(--muted); }
  .findings { list-style: none; padding: 0; display: grid; gap: 0.35rem; }
  .findings li { font-size: 0.85rem; padding-left: 0.5rem; border-left: 3px solid var(--border); }
  .findings li.bad { border-left-color: var(--bad); }
  .findings li.warn { border-left-color: var(--warn); }
  textarea { width: 100%; min-height: 10rem; }
  .actions { display: flex; gap: 0.5rem; margin-top: 0.6rem; }
  @media (max-width: 800px) {
    .grid { grid-template-columns: 1fr; }
  }
</style>
