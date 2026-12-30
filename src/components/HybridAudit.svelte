<script lang="ts">
  let url = $state("");
  let name = $state("");
  let email = $state("");
  let notes = $state("");
  let company = $state("");
  let status = $state<"idle" | "checking" | "ready" | "submitting" | "done" | "error">("idle");
  let findings = $state<{ label: string; level: "ok" | "info" | "warn" | "bad" }[]>([]);
  let message = $state("");
  let debounce: ReturnType<typeof setTimeout> | null = null;

  const API = import.meta.env.PUBLIC_API_URL || "https://webrehabstl-api.geekhaus314.workers.dev";

  function normalize(input: string) {
    let value = input.trim();
    if (!value) return "";
    if (!/^https?:\/\//i.test(value)) value = "https://" + value;
    try {
      return new URL(value).href;
    } catch {
      return "";
    }
  }

  async function runLightAudit(target: string) {
    status = "checking";
    findings = [];
    const results: typeof findings = [];

    results.push({
      label: target.startsWith("https://") ? "Uses HTTPS" : "Not on HTTPS",
      level: target.startsWith("https://") ? "ok" : "bad",
    });

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(target, {
        method: "GET",
        mode: "cors",
        signal: controller.signal,
        redirect: "follow",
      }).catch(() => null);
      clearTimeout(timer);

      if (res) {
        results.push({
          label: res.ok ? `Responds (${res.status})` : `Responded with ${res.status}`,
          level: res.ok ? "ok" : "warn",
        });
        const ct = res.headers.get("content-type") || "";
        if (ct.includes("text/html")) {
          const html = await res.text();
          const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
          const title = titleMatch?.[1]?.trim() || "";
          results.push({
            label: title
              ? `Title present (${title.slice(0, 48)}${title.length > 48 ? "…" : ""})`
              : "No <title> found",
            level: title ? "ok" : "bad",
          });
          const hasViewport = /name=["']viewport["']/i.test(html);
          results.push({
            label: hasViewport ? "Mobile viewport meta present" : "Missing viewport meta",
            level: hasViewport ? "ok" : "warn",
          });
          const hasH1 = /<h1[\s>]/i.test(html);
          results.push({
            label: hasH1 ? "Has an H1" : "No H1 detected",
            level: hasH1 ? "ok" : "warn",
          });
        }
      } else {
        results.push({
          label: "Could not fetch the page from this browser — submit for the full checkup",
          level: "warn",
        });
      }
    } catch {
      results.push({
        label: "Live fetch blocked — submit for the full checkup",
        level: "warn",
      });
    }

    findings = results;
    status = "ready";
  }

  function onUrlInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    url = value;
    if (status === "done") status = "idle";
    findings = [];
    message = "";
    if (debounce) clearTimeout(debounce);
    const normalized = normalize(value);
    if (!normalized) return;
    debounce = setTimeout(() => runLightAudit(normalized), 550);
  }

  async function onSubmit(event: Event) {
    event.preventDefault();
    const normalized = normalize(url);
    if (!normalized || !email.trim()) {
      status = "error";
      message = "Website and email are required.";
      return;
    }
    status = "submitting";
    message = "";
    try {
      const res = await fetch(`${API}/api/checkup`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          website: normalized,
          name: name.trim() || undefined,
          email: email.trim(),
          notes: notes.trim() || undefined,
          company: company.trim() || undefined,
          clientFindings: findings,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data?.id) {
        findings = [];
        throw new Error(data?.error || "The checkup could not be saved.");
      }
      findings = Array.isArray(data.findings) ? data.findings : findings;
      status = "done";
      message = data.message || "Checkup saved.";
    } catch (error) {
      status = "error";
      message =
        error instanceof Error
          ? error.message
          : "The checkup could not be saved. Call (636) 448-3574 or email hello@webrehabstl.com.";
    }
  }
</script>

<section class="audit" id="checkup">
  <div class="audit-card">
    <p class="eyebrow">Free website checkup</p>
    <h2>Send your site</h2>
    <p class="note">Type the URL for instant light checks. Submit for the full free report.</p>

    <form onsubmit={onSubmit}>
      <label class="field hp" aria-hidden="true">
        <span>Company</span>
        <input type="text" name="company" tabindex="-1" autocomplete="off" bind:value={company} />
      </label>
      <label class="field">
        <span>Website address *</span>
        <input type="text" name="website" placeholder="yourbusiness.com" autocomplete="url" value={url} oninput={onUrlInput} required />
      </label>
      <label class="field">
        <span>Your name</span>
        <input type="text" name="name" autocomplete="name" bind:value={name} placeholder="Who should we ask for?" />
      </label>
      <label class="field">
        <span>Email * <small>(for the report)</small></span>
        <input type="email" name="email" autocomplete="email" bind:value={email} placeholder="you@yourbusiness.com" required />
      </label>
      <label class="field">
        <span>Anything we should know?</span>
        <textarea name="notes" rows="3" bind:value={notes} placeholder="Optional"></textarea>
      </label>

      {#if status === "checking"}
        <p class="status checking">Checking…</p>
      {/if}

      {#if findings.length}
        <ul class="findings">
          {#each findings as finding}
            <li class={finding.level}>{finding.label}</li>
          {/each}
        </ul>
      {/if}

      {#if message}
        <p class={`status${status === "done" ? " done" : ""}${status === "error" ? " error" : ""}`} role="status">{message}</p>
      {/if}

      <button class="btn btn-primary" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Saving…" : "Get the full free report"}
      </button>
      <p class="fine">No cost. No drip. The report is yours either way. If this form cannot save, call (636) 448-3574.</p>
    </form>
  </div>
</section>

<style>
  .audit { padding: 2rem 0 3rem; }
  .audit-card {
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: 1rem;
    padding: 1.5rem 1.35rem 1.75rem;
    max-width: 28rem;
  }
  .eyebrow {
    margin: 0 0 0.35rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent);
    font-weight: 700;
  }
  h2 { margin: 0 0 0.4rem; font-size: 1.35rem; }
  .note { margin: 0 0 1.1rem; color: var(--text-muted); font-size: 0.9rem; }
  .field {
    display: grid;
    gap: 0.35rem;
    margin-bottom: 0.85rem;
    font-size: 0.85rem;
    color: var(--text-muted);
  }
  .hp {
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
  input, textarea {
    width: 100%;
    padding: 0.7rem 0.8rem;
    border-radius: 0.45rem;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text);
    font: inherit;
  }
  input:focus, textarea:focus {
    outline: 2px solid color-mix(in srgb, var(--accent) 50%, transparent);
    border-color: var(--accent);
  }
  .status { font-size: 0.85rem; margin: 0 0 0.6rem; }
  .checking { color: var(--text-muted); }
  .done { color: var(--accent); }
  .error { color: var(--danger); }
  .findings {
    list-style: none;
    padding: 0;
    margin: 0 0 1rem;
    display: grid;
    gap: 0.35rem;
  }
  .findings li {
    font-size: 0.85rem;
    padding: 0.4rem 0.55rem;
    border-radius: 0.35rem;
    background: color-mix(in srgb, var(--bg) 80%, transparent);
    border-left: 3px solid var(--border);
  }
  .findings li.ok, .findings li.info { border-left-color: var(--accent); }
  .findings li.warn { border-left-color: var(--warning); }
  .findings li.bad { border-left-color: var(--danger); }
  .fine { margin: 0.65rem 0 0; font-size: 0.78rem; color: var(--text-muted); }
  .btn { width: 100%; }
  .btn:disabled { opacity: 0.7; cursor: wait; }
</style>
