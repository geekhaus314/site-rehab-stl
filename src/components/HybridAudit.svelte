<script lang="ts">
  let url = $state("");
  let name = $state("");
  let email = $state("");
  let notes = $state("");
  let status = $state<"idle" | "checking" | "ready" | "submitting" | "done" | "error">("idle");
  let findings = $state<{ label: string; level: "ok" | "warn" | "bad" }[]>([]);
  let message = $state("");
  let fieldError = $state("");
  let debounce: ReturnType<typeof setTimeout> | null = null;

  const API = import.meta.env.PUBLIC_API_URL || "https://webrehabstl-api.geekhaus314.workers.dev";

  function normalize(input: string) {
    let u = input.trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    try {
      return new URL(u).href;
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
      const t = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(target, {
        method: "GET",
        mode: "cors",
        signal: controller.signal,
        redirect: "follow",
      }).catch(() => null);
      clearTimeout(t);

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
              ? `Title present (${title.slice(0, 48)}${title.length > 48 ? "..." : ""})`
              : "No title found",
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
          label: "Could not fetch the page from this browser. Submit for the full report.",
          level: "warn",
        });
      }
    } catch {
      results.push({
        label: "Live fetch blocked. Submit for the full report.",
        level: "warn",
      });
    }

    findings = results;
    status = "ready";
  }

  function onUrlInput(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    url = value;
    if (status === "done") status = "idle";
    findings = [];
    if (debounce) clearTimeout(debounce);
    const normalized = normalize(value);
    if (!normalized) return;
    debounce = setTimeout(() => runLightAudit(normalized), 550);
  }

  async function onSubmit(e: Event) {
    e.preventDefault();
    const normalized = normalize(url);
    if (!normalized || !email.trim()) {
      status = "error";
      fieldError = !normalized ? "Enter a website address." : "Enter an email for the report.";
      message = "Fix the marked fields, then send again.";
      return;
    }
    fieldError = "";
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
          clientFindings: findings,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      status = "done";
      message = "Checkup requested. I send the plain report by email.";
    } catch {
      const subject = encodeURIComponent(`Free checkup: ${normalized}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nWebsite: ${normalized}\nNotes: ${notes}\n\nClient findings: ${JSON.stringify(findings)}`,
      );
      window.location.href = `mailto:hello@webrehabstl.com?subject=${subject}&body=${body}`;
      status = "done";
      message = "The checkup API did not answer. I opened an email draft. Send it to finish the request.";
    }
  }
</script>

<section class="audit" id="checkup">
  <div class="audit-sheet">
    <p class="kicker">38-point checkup</p>
    <h2>Send the site address</h2>
    <p class="note">Light checks run as you type. The full report is free. You keep it either way.</p>

    <form onsubmit={onSubmit}>
      <label class="field">
        <span>Website address</span>
        <input type="text" name="website" placeholder="yourbusiness.com" autocomplete="url" value={url} oninput={onUrlInput} required />
      </label>
      <label class="field">
        <span>Your name</span>
        <input type="text" name="name" autocomplete="name" bind:value={name} />
      </label>
      <label class="field">
        <span>Email for the report</span>
        <input type="email" name="email" autocomplete="email" bind:value={email} required />
      </label>
      <label class="field">
        <span>Anything I should know</span>
        <textarea name="notes" rows="3" bind:value={notes}></textarea>
      </label>

      {#if status === "checking"}
        <p class="status checking">Checking the address.</p>
      {/if}

      {#if findings.length}
        <ul class="findings">
          {#each findings as f}
            <li class={f.level}>{f.label}</li>
          {/each}
        </ul>
      {/if}

      {#if fieldError}
        <p class="status error" id="checkup-error">{fieldError}</p>
      {/if}
      <p class="status" class:done={status === "done"} class:error={status === "error"} aria-live="polite">{message}</p>

      <button class="btn btn-primary" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending" : "Request the free report"}
      </button>
    </form>
  </div>
</section>

<style>
  .audit {
    padding: 0;
  }

  .audit-sheet {
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
    padding: 1.15rem 1.1rem 1.3rem;
  }

  .kicker {
    margin: 0 0 0.35rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  h2 {
    margin: 0 0 0.4rem;
    font-size: 1.35rem;
  }

  .note {
    margin: 0 0 1rem;
    color: var(--text-muted);
    font-size: 0.95rem;
  }

  .field {
    display: grid;
    gap: 0.3rem;
    margin-bottom: 0.8rem;
    font-size: 0.9rem;
  }

  input,
  textarea {
    width: 100%;
    min-height: 44px;
    padding: 0.65rem 0.7rem;
    border-radius: 2px;
    border: 1px solid var(--border-strong);
    background: var(--bg);
    color: var(--text);
    font: inherit;
  }

  .status {
    font-size: 0.9rem;
    margin: 0 0 0.6rem;
  }

  .checking {
    color: var(--text-muted);
  }

  .done {
    color: var(--text);
  }

  .error {
    color: var(--signal-text);
  }

  .findings {
    list-style: none;
    padding: 0;
    margin: 0 0 1rem;
    border-top: 1px solid var(--border-subtle);
  }

  .findings li {
    font-size: 0.88rem;
    font-family: var(--font-mono);
    padding: 0.45rem 0;
    border-bottom: 1px solid var(--border-subtle);
  }

  .findings li.ok {
    color: var(--text);
  }

  .findings li.warn,
  .findings li.bad {
    color: var(--signal-text);
  }

  .btn {
    width: 100%;
  }

  .btn:disabled {
    opacity: 0.7;
    cursor: wait;
  }
</style>
