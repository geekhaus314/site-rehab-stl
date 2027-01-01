<script lang="ts">
  import { isTierId, tiers, type TierId } from "../lib/tiers";

  let name = $state("");
  let email = $state("");
  let phone = $state("");
  let website = $state("");
  let tier = $state<TierId | "">("");
  let message = $state("");
  let companyWebsite = $state("");
  let status = $state<"idle" | "submitting" | "done" | "error">("idle");
  let notice = $state("");
  let errors = $state<{ name?: string; email?: string; message?: string }>({});

  function validate() {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Enter the name I should use.";
    if (!email.trim()) next.email = "Enter an email I can reply to.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter an email with an @ and a domain.";
    if (!message.trim()) next.message = "Say what is broken, or what you need built.";
    errors = next;
    return Object.keys(next).length === 0;
  }

  function reset() {
    name = "";
    email = "";
    phone = "";
    website = "";
    message = "";
    status = "idle";
    notice = "";
    errors = {};
  }

  $effect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("tier");
    if (isTierId(requested)) tier = requested;
  });

  async function onSubmit(event: Event) {
    event.preventDefault();
    if (status === "submitting") return;
    if (companyWebsite.trim()) {
      status = "done";
      notice = "Request received. I will reply from hello@webrehabstl.com.";
      return;
    }
    if (!validate()) {
      status = "error";
      notice = "Fix the marked fields, then send again.";
      return;
    }

    status = "submitting";
    notice = "";

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          website: website.trim() || undefined,
          tier: tier || undefined,
          message: message.trim(),
          company_website: companyWebsite.trim(),
          page: window.location.href,
        }),
      });
      const body = (await res.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!res.ok && res.status !== 202) {
        status = "error";
        notice = body?.error || "The request did not save. Try again, or call (636) 448-3574.";
        return;
      }
      status = "done";
      notice = body?.message || "Request received. I will reply from hello@webrehabstl.com.";
    } catch {
      status = "error";
      notice = "The request did not save. Try again, or call (636) 448-3574.";
    }
  }
</script>

{#if status === "done"}
  <div class="success" role="status" aria-live="polite">
    <h2>Request received</h2>
    <p>{notice}</p>
    <p>
      Need a reply quickly? Call
      <a class="phone" href="tel:+16364483574">(636) 448-3574</a>
      or email
      <a href="mailto:hello@webrehabstl.com">hello@webrehabstl.com</a>.
    </p>
    <button class="btn btn-ghost" type="button" onclick={reset}>Send another request</button>
  </div>
{:else}
  <form class="contact-form" onsubmit={onSubmit} novalidate>
    <label class="hp" aria-hidden="true">
      Company website
      <input type="text" name="company_website" tabindex="-1" autocomplete="off" bind:value={companyWebsite} />
    </label>

    <label>
      <span>Name</span>
      <input type="text" name="name" autocomplete="name" bind:value={name} required aria-invalid={errors.name ? "true" : "false"} aria-describedby={errors.name ? "err-name" : undefined} />
      {#if errors.name}<span class="field-error" id="err-name">{errors.name}</span>{/if}
    </label>

    <label>
      <span>Email</span>
      <input type="email" name="email" autocomplete="email" bind:value={email} required aria-invalid={errors.email ? "true" : "false"} aria-describedby={errors.email ? "err-email" : undefined} />
      {#if errors.email}<span class="field-error" id="err-email">{errors.email}</span>{/if}
    </label>

    <label>
      <span>Phone</span>
      <input type="tel" name="phone" autocomplete="tel" bind:value={phone} />
    </label>

    <label>
      <span>Website address</span>
      <input type="text" name="website" autocomplete="url" bind:value={website} placeholder="yourbusiness.com" />
    </label>

    <label>
      <span>Job</span>
      <select name="tier" bind:value={tier}>
        <option value="">Not sure yet</option>
        {#each tiers as item}
          <option value={item.id}>{item.name}, {item.turnaround}</option>
        {/each}
      </select>
    </label>

    <label>
      <span>What is broken, or what do you need built</span>
      <textarea name="message" rows="6" bind:value={message} required aria-invalid={errors.message ? "true" : "false"} aria-describedby={errors.message ? "err-message" : undefined}></textarea>
      {#if errors.message}<span class="field-error" id="err-message">{errors.message}</span>{/if}
    </label>

    <p class="notice" class:error={status === "error"} aria-live="polite">{notice}</p>

    <button class="btn btn-primary" type="submit" disabled={status === "submitting"}>
      {status === "submitting" ? "Sending" : "Send the work request"}
    </button>
  </form>
{/if}

<style>
  .contact-form, .success {
    display: grid;
    gap: 0.9rem;
    max-width: 38rem;
  }
  .success h2 { margin: 0; font-size: 1.7rem; }
  label { display: grid; gap: 0.3rem; font-size: 0.95rem; }
  input, textarea, select {
    width: 100%;
    min-height: 44px;
    padding: 0.65rem 0.7rem;
    border: 1px solid var(--border-strong);
    border-radius: 2px;
    background: var(--bg-surface);
    color: var(--text);
    font: inherit;
  }
  textarea { min-height: 8rem; resize: vertical; }
  .hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
  .notice { margin: 0; color: var(--text); }
  .notice.error, .field-error { color: var(--signal-text); }
  .field-error { font-size: 0.95rem; }
  .btn:disabled { opacity: 0.7; cursor: wait; }
</style>
