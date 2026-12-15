<script lang="ts">
  import { studio } from "../lib/studio";
  import { AUDIT_API } from "../lib/config";

  let url = $state("");
  let name = $state("");
  let email = $state("");
  let notes = $state("");
  let status = $state<"idle" | "checking" | "ready" | "submitting" | "done" | "error">("idle");
  let quickFindings = $state<string[]>([]);
  let deepFindings = $state<{ category: string; level: string; message: string }[]>([]);
  let score = $state<number | null>(null);
  let message = $state("");

  const debounceMs = 600;
  let timer: ReturnType<typeof setTimeout> | null = null;

  function normalizeUrl(raw: string) {
    let u = raw.trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    try {
      return new URL(u).href;
    } catch {
      return "";
    }
  }

  function runQuickChecks(raw: string) {
    const findings: string[] = [];
    const normalized = normalizeUrl(raw);
    if (!normalized) {
      quickFindings = [];
      status = "idle";
      return;
    }

    status = "checking";
    if (!normalized.startsWith("https://")) {
      findings.push("Site is not on HTTPS — browsers mark this as not secure.");
    }
    if (
      normalized.includes("wixsite.com") ||
      normalized.includes("squarespace.com") ||
      normalized.includes("weebly.com")
    ) {
      findings.push("Looks like a hosted builder domain — ownership and speed often suffer.");
    }
    if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(normalized)) {
      findings.push("Using a raw IP instead of a domain — hurts trust and local SEO.");
    }
    findings.push("Deeper checks run when you request the full free report.");

    quickFindings = findings;
    status = "ready";
  }

  function onUrlInput(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    url = value;
    deepFindings = [];
    score = null;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => runQuickChecks(value), debounceMs);
  }

  async function submit(e: Event) {
    e.preventDefault();
    const normalized = normalizeUrl(url);
    if (!normalized || !name.trim() || !email.trim()) {
      message = "Name, email, and a valid website address are required.";
      status = "error";
      return;
    }
    status = "submitting";
    message = "";
    deepFindings = [];
    score = null;

    const payload = {
      name: name.trim(),
      email: email.trim(),
      website: normalized,
      notes: notes.trim() || undefined,
    };

    // Prefer edge Worker when configured
    if (AUDIT_API) {
      try {
        const res = await fetch(`${AUDIT_API.replace(/\/$/, "")}/audit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Audit request failed");
        }
        deepFindings = data.audit?.findings || [];
        score = data.audit?.score ?? null;
        status = "done";
        message =
          data.message ||
          "Report ready. We saved your request and will follow up if needed.";
        return;
      } catch (err) {
        console.error(err);
        message = "Could not reach the audit service. Falling back to email…";
        // fall through to mailto
      }
    }

    // Mailto fallback (no Worker configured or request failed)
    try {
      const subject = `Free website checkup — ${normalized}`;
      const body = [
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Website: ${normalized}`,
        payload.notes ? `Notes: ${payload.notes}` : "",
        "",
        "Quick client-side findings:",
        ...quickFindings.map((f) => `- ${f}`),
      ]
        .filter(Boolean)
        .join("\n");

      window.location.href = `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status = "done";
      message =
        "Report request prepared. Send the email to receive your free plain-language checkup.";
    } catch {
      status = "error";
      message = "Something went wrong. Call or email us directly.";
    }
  }
</script>

<section class="audit" id="checkup">
  <div class="card">
    <p class="eyebrow">Free website checkup</p>
    <h2>Send your site</h2>
    <p class="note">Type the URL — light checks run immediately. Full plain-English report is free.</p>

    <form onsubmit={submit}>
      <label>
        <span>Website address *</span>
        <input
          type="text"
          placeholder="yourbusiness.com"
          value={url}
          oninput={onUrlInput}
          autocomplete="url"
          required
        />
      </label>

      {#if status === "checking"}
        <p class="live">Checking basics…</p>
      {/if}

      {#if quickFindings.length > 0 && status !== "done"}
        <ul class="findings">
          {#each quickFindings as finding}
            <li>{finding}</li>
          {/each}
        </ul>
      {/if}

      <div class="row">
        <label>
          <span>Your name *</span>
          <input type="text" bind:value={name} autocomplete="name" required />
        </label>
        <label>
          <span>Email *</span>
          <input
            type="email"
            bind:value={email}
            autocomplete="email"
            required
            placeholder="you@yourbusiness.com"
          />
        </label>
      </div>

      <label>
        <span>Anything we should know? <small>optional</small></span>
        <textarea
          bind:value={notes}
          rows="3"
          placeholder="What the site is for, what feels broken, deadlines…"
        ></textarea>
      </label>

      <button class="btn" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Running free report…" : "Request the free checkup"}
      </button>

      {#if score !== null}
        <p class="score">Snapshot score: <strong>{score}</strong> / 100</p>
      {/if}

      {#if deepFindings.length > 0}
        <ul class="findings deep">
          {#each deepFindings as f}
            <li class={f.level}>
              <span class="cat">{f.category}</span>
              {f.message}
            </li>
          {/each}
        </ul>
      {/if}

      {#if message}
        <p class="msg" class:error={status === "error"}>{message}</p>
      {/if}

      <p class="privacy">
        Free. No sales drip. By submitting you agree we may email the report.
        Prefer to talk? <a href={studio.phoneHref}>{studio.phone}</a>
      </p>
    </form>
  </div>
</section>

<style>
  .audit {
    padding: 0;
  }
  .card {
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.75rem;
    max-width: 560px;
  }
  .eyebrow {
    margin: 0 0 0.35rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--accent);
    font-weight: 600;
  }
  h2 {
    margin: 0 0 0.35rem;
    font-size: 1.5rem;
  }
  .note {
    margin: 0 0 1.25rem;
    color: var(--text-muted);
    font-size: 0.95rem;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.85rem;
    color: var(--text-muted);
  }
  input,
  textarea {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.65rem 0.75rem;
    color: var(--text);
    font: inherit;
  }
  input:focus,
  textarea:focus {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }
  @media (max-width: 520px) {
    .row {
      grid-template-columns: 1fr;
    }
  }
  .live {
    margin: 0;
    font-size: 0.85rem;
    color: var(--accent);
  }
  .findings {
    margin: 0;
    padding: 0.75rem 0.75rem 0.75rem 1.4rem;
    background: rgba(0, 212, 170, 0.06);
    border: 1px solid rgba(0, 212, 170, 0.2);
    border-radius: 8px;
    font-size: 0.85rem;
    color: var(--text);
  }
  .findings.deep li {
    margin-bottom: 0.4rem;
  }
  .findings .cat {
    display: inline-block;
    min-width: 5.5rem;
    font-weight: 600;
    color: var(--text-muted);
    margin-right: 0.35rem;
  }
  .findings li.bad .cat {
    color: var(--danger);
  }
  .findings li.warn .cat {
    color: var(--warn);
  }
  .score {
    margin: 0;
    font-size: 0.95rem;
  }
  .score strong {
    color: var(--accent);
  }
  .btn {
    align-self: flex-start;
    margin-top: 0.25rem;
  }
  .btn:disabled {
    opacity: 0.6;
    cursor: wait;
  }
  .msg {
    margin: 0;
    font-size: 0.9rem;
    color: var(--accent);
  }
  .msg.error {
    color: var(--danger);
  }
  .privacy {
    margin: 0.25rem 0 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }
</style>
