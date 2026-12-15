<script lang="ts">
  type Lead = {
    id: string;
    website: string;
    name?: string;
    email: string;
    notes?: string;
    status: string;
    createdAt: string;
    clientFindings?: { label: string; level: string }[];
  };

  const API = import.meta.env.PUBLIC_API_URL || 'https://webrehabstl-api.geekhaus314.workers.dev';

  let leads = $state<Lead[]>([]);
  let loading = $state(true);
  let error = $state('');
  let selected = $state<Lead | null>(null);
  let pitch = $state('');
  let pitchLoading = $state(false);
  let token = $state('');

  async function load() {
    loading = true;
    error = '';
    try {
      const res = await fetch(`${API}/api/leads`, {
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      leads = data.leads || [];
    } catch (e) {
      error = 'Could not load leads (is the Worker running / auth set?). Showing empty list.';
      leads = [];
    } finally {
      loading = false;
    }
  }

  async function generatePitch(lead: Lead) {
    selected = lead;
    pitch = '';
    pitchLoading = true;
    try {
      const res = await fetch(`${API}/api/pitch`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ leadId: lead.id, website: lead.website, findings: lead.clientFindings }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      pitch = data.pitch || '';
    } catch {
      pitch = `Hi — I ran a quick pass on ${lead.website}. A few things stood out that usually cost local businesses calls. Happy to send the plain report and a fixed-scope fix if useful.\n\n— Jake, Web Rehab STL`;
    } finally {
      pitchLoading = false;
    }
  }

  function mailtoPitch(lead: Lead) {
    const subject = encodeURIComponent(`Quick look at ${lead.website}`);
    const body = encodeURIComponent(pitch);
    window.open(`mailto:${lead.email}?subject=${subject}&body=${body}`, '_blank');
  }

  $effect(() => {
    load();
  });
</script>

<section class="dash">
  <div class="toolbar">
    <h1>Inquiries & leads</h1>
    <div class="tools">
      <input type="password" placeholder="Admin token" bind:value={token} />
      <button type="button" onclick={load}>Refresh</button>
    </div>
  </div>

  {#if loading}
    <p class="muted">Loading…</p>
  {:else if error}
    <p class="warn">{error}</p>
  {/if}

  <div class="grid">
    <div class="list">
      {#if !leads.length && !loading}
        <p class="muted">No leads yet. Submissions from the free checkup will show here.</p>
      {/if}
      {#each leads as lead}
        <button type="button" class="row" class:active={selected?.id === lead.id} onclick={() => generatePitch(lead)}>
          <strong>{lead.website.replace(/^https?:\/\//, '')}</strong>
          <span>{lead.email}</span>
          <span class="meta">{lead.status} · {new Date(lead.createdAt).toLocaleString()}</span>
        </button>
      {/each}
    </div>

    <div class="detail">
      {#if selected}
        <h2>{selected.website}</h2>
        <p>{selected.name || '—'} · {selected.email}</p>
        {#if selected.notes}<p class="notes">{selected.notes}</p>{/if}

        <h3>AI pitch</h3>
        {#if pitchLoading}
          <p class="muted">Generating…</p>
        {:else}
          <textarea rows="10" bind:value={pitch}></textarea>
          <div class="actions">
            <button type="button" onclick={() => mailtoPitch(selected!)}>Open email to send</button>
            <button type="button" class="ghost" onclick={() => generatePitch(selected!)}>Regenerate</button>
          </div>
        {/if}
      {:else}
        <p class="muted">Select a lead to generate a pitch and follow up.</p>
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
  .tools { display: flex; gap: 0.5rem; }
  input, textarea, button {
    font: inherit;
    border-radius: 0.4rem;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--text);
    padding: 0.5rem 0.7rem;
  }
  button { cursor: pointer; background: var(--accent); color: #04120e; border: none; font-weight: 600; }
  button.ghost { background: transparent; color: var(--text); border: 1px solid var(--border); }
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
  textarea { width: 100%; min-height: 10rem; }
  .actions { display: flex; gap: 0.5rem; margin-top: 0.6rem; }
  @media (max-width: 800px) {
    .grid { grid-template-columns: 1fr; }
  }
</style>
