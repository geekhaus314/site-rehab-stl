<script lang="ts">
  type Status = "idle" | "scanning" | "scanned" | "submitting" | "success" | "error";

  interface ScanFinding {
    code: string;
    label: string;
    detail: string;
    quote: string;
  }

  interface ScanResult {
    url: string;
    title: string;
    reachable: boolean;
    health: number | null;
    summary: string;
    findings: ScanFinding[];
    note: string;
  }

  let status = $state<Status>("idle");
  let message = $state("");
  let consent = $state(false);
  let name = $state("");
  let email = $state("");
  let website = $state("");
  let notes = $state("");
  let companyWebsite = $state("");
  let scan = $state<ScanResult | null>(null);
  let followUpOpen = $state(false);
  let errors = $state<{ website?: string; name?: string; email?: string; consent?: string }>({});

  const isBusy = $derived(status === "submitting" || status === "scanning");
  const showFollowUp = $derived(followUpOpen || scan !== null || status === "error");

  function reset() {
    status = "idle";
    message = "";
    consent = false;
    name = "";
    email = "";
    website = "";
    notes = "";
    scan = null;
    followUpOpen = false;
    errors = {};
  }

  function validateScan() {
    const next: typeof errors = {};
    if (!website.trim()) next.website = "Enter the website address to check.";
    errors = next;
    return Object.keys(next).length === 0;
  }

  function validateFollowUp() {
    const next: typeof errors = {};
    if (!website.trim()) next.website = "Enter the website address to check.";
    if (!name.trim()) next.name = "Enter the name I should use.";
    if (!email.trim()) next.email = "Enter an email for the report.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter an email with an @ and a domain.";
    if (!consent) next.consent = "Confirm that the report may be emailed to you.";
    errors = next;
    return Object.keys(next).length === 0;
  }

  $effect(() => {
    if (typeof window === "undefined") return;
    const onCheckup = (event: Event) => {
      const detail = (event as CustomEvent<{ url?: string }>).detail;
      if (!detail?.url) return;
      website = detail.url;
      void runScan();
    };
    window.addEventListener("webrehab:checkup", onCheckup);
    return () => window.removeEventListener("webrehab:checkup", onCheckup);
  });

  async function runScan() {
    if (!validateScan()) {
      status = "error";
      message = "Fix the marked fields, then run the report again.";
      return;
    }

    status = "scanning";
    message = "";
    scan = null;

    try {
      const response = await fetch("/api/checkup/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ website, company_website: companyWebsite }),
      });
      const body = (await response.json().catch(() => null)) as (ScanResult & { error?: string }) | null;
      if (!response.ok) {
        status = "error";
        message = body?.error || "The instant check could not finish. Try again, or skip to the hand review.";
        followUpOpen = true;
        return;
      }
      scan = body as ScanResult;
      status = "scanned";
      followUpOpen = true;
    } catch {
      status = "error";
      message = "The instant check could not finish. Try again, or skip to the hand review.";
      followUpOpen = true;
    }
  }

  function skipToHandReview() {
    followUpOpen = true;
    if (status === "idle") status = "scanned";
  }

  async function handleSubmit(event: Event) {
    event.preventDefault();
    if (status === "submitting") return;
    if (!validateFollowUp()) {
      status = "error";
      message = "Fix the marked fields, then send again.";
      followUpOpen = true;
      return;
    }

    status = "submitting";
    message = "";

    try {
      const response = await fetch("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          website: website.trim(),
          message: notes.trim(),
          company_website: companyWebsite.trim(),
          consent,
          findings: scan?.findings ?? [],
          source: typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("utm_source") ?? "",
          page: typeof window === "undefined" ? "" : window.location.href,
        }),
      });
      const body = (await response.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!response.ok && response.status !== 202) {
        status = "error";
        message = body?.error || "The request did not save. Try again, or call (636) 448-3574.";
        return;
      }
      status = "success";
      message = body?.message || "Checkup request received. The report goes to your email.";
    } catch {
      status = "error";
      message = "The request did not save. Try again, or call (636) 448-3574.";
    }
  }
</script>

<section class="audit" id="checkup">
  <div class="audit-sheet">
    <h2>Send the site address</h2>
    <p class="note">The instant report needs only the address. The hand review is optional after that.</p>

    {#if status === "success"}
      <div class="success" role="status" aria-live="polite">
        <h3>Follow-up requested</h3>
        <p>{message}</p>
        <p>
          Need a reply quickly? Email
          <a href="mailto:hello@webrehabstl.com">hello@webrehabstl.com</a>
          or call
          <a class="phone" href="tel:+16364483574">(636) 448-3574</a>.
        </p>
        <button class="btn btn-ghost" type="button" onclick={reset}>Request another checkup</button>
      </div>
    {:else}
      <form onsubmit={handleSubmit} novalidate>
        <label class="field">
          <span>Website address</span>
          <input
            type="text"
            name="website"
            placeholder="yourbusiness.com"
            autocomplete="url"
            bind:value={website}
            aria-invalid={errors.website ? "true" : "false"}
            aria-describedby={errors.website ? "err-website" : undefined}
          />
          {#if errors.website}<span class="field-error" id="err-website">{errors.website}</span>{/if}
        </label>

        <div class="scan-row">
          <button class="btn btn-primary" type="button" onclick={runScan} disabled={isBusy}>
            {status === "scanning" ? "Checking the homepage" : "Run the instant report"}
          </button>
          <p class="scan-note">Automated first look. No email required.</p>
          {#if !showFollowUp}
            <button class="btn-text" type="button" onclick={skipToHandReview}>Skip to the hand review</button>
          {/if}
        </div>

        {#if scan}
          <section class="report" aria-live="polite">
            <h3>{scan.title || scan.url}</h3>
            <p>{scan.summary}</p>
            {#if scan.findings.length}
              <ol class="findings">
                {#each scan.findings as finding (finding.code + finding.label)}
                  <li>
                    <strong>{finding.label}</strong>
                    <span>{finding.quote || finding.detail}</span>
                  </li>
                {/each}
              </ol>
            {:else}
              <p>No automated homepage findings were recorded.</p>
            {/if}
            <p class="scan-note">{scan.note}</p>
          </section>
        {/if}

        <label class="hp" aria-hidden="true">
          Company website
          <input type="text" name="company_website" tabindex="-1" autocomplete="off" bind:value={companyWebsite} />
        </label>

        {#if showFollowUp}
          <p class="follow">Want a hand review? Leave a name and email.</p>

          <label class="field">
            <span>Your name</span>
            <input
              type="text"
              name="name"
              autocomplete="name"
              bind:value={name}
              aria-invalid={errors.name ? "true" : "false"}
              aria-describedby={errors.name ? "err-name" : undefined}
            />
            {#if errors.name}<span class="field-error" id="err-name">{errors.name}</span>{/if}
          </label>

          <label class="field">
            <span>Email for the report</span>
            <input
              type="email"
              name="email"
              autocomplete="email"
              bind:value={email}
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "err-email" : undefined}
            />
            {#if errors.email}<span class="field-error" id="err-email">{errors.email}</span>{/if}
          </label>

          <label class="field">
            <span>Anything I should know</span>
            <textarea name="notes" rows="3" bind:value={notes}></textarea>
          </label>

          <label class="consent">
            <input type="checkbox" bind:checked={consent} />
            <span>Web Rehab STL may email the checkup report to me. No newsletter.</span>
          </label>
          {#if errors.consent}<span class="field-error">{errors.consent}</span>{/if}

          <p class="status" class:error={status === "error"} aria-live="polite">{message}</p>

          <button class="btn btn-primary" type="submit" disabled={isBusy}>
            {status === "submitting" ? "Sending" : "Request the follow-up review"}
          </button>
          <p class="privacy">By sending this, you agree to the <a href="/privacy">privacy notice</a>.</p>
        {:else if message}
          <p class="status" class:error={status === "error"} aria-live="polite">{message}</p>
        {/if}
      </form>
    {/if}
  </div>
</section>

<style>
  .audit { padding: 0; }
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
  h2 { margin: 0 0 0.4rem; font-size: 1.7rem; }
  h3 { margin: 0 0 0.4rem; font-size: 1.3rem; }
  .note, .scan-note, .privacy, .follow { margin: 0 0 1rem; color: var(--text-muted); font-size: 0.95rem; }
  .field, .consent { display: grid; gap: 0.3rem; margin-bottom: 0.8rem; font-size: 0.95rem; }
  .consent { grid-template-columns: auto 1fr; align-items: start; }
  input, textarea {
    width: 100%;
    min-height: 44px;
    padding: 0.65rem 0.7rem;
    border-radius: 2px;
    border: 1px solid var(--border-strong);
    background: var(--bg);
    color: var(--text);
    font: inherit;
  }
  .scan-row { display: grid; gap: 0.55rem; margin-bottom: 1rem; }
  .status, .field-error { font-size: 0.95rem; margin: 0 0 0.6rem; }
  .error, .field-error { color: var(--signal-text); }
  .findings { list-style: none; padding: 0; margin: 0 0 1rem; border-top: 1px solid var(--border-subtle); }
  .findings li { display: grid; gap: 0.2rem; padding: 0.55rem 0; border-bottom: 1px solid var(--border-subtle); }
  .findings span { color: var(--text-muted); }
  .hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
  .btn { width: 100%; }
  .btn:disabled { opacity: 0.7; cursor: wait; }
  .success { display: grid; gap: 0.7rem; }
  .report { margin: 0 0 1rem; padding-top: 0.4rem; border-top: 1px solid var(--border-strong); }
</style>
