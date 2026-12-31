<script lang="ts">
  const items = [
    {
      id: "get",
      q: "What do I get from the free checkup?",
      a: "You can run an instant automated report on the public homepage, then send a follow-up if you want a hand review. The findings are in plain language. You keep the report either way.",
    },
    {
      id: "time",
      q: "How long does the checkup take?",
      a: "The instant report runs in the browser. A hand review is usually sent within two business days. If the site needs a deeper look, I say so first.",
    },
    {
      id: "cost",
      q: "What does a repair or rebuild cost?",
      a: "The rate sheet lists four posted jobs: Mobile fix $249, Speed and SEO $549, Booking capture $895, and Rebuild lite $1,295. The real number comes after I have looked at the site, and it does not go up from that quote unless you add work.",
    },
    {
      id: "current",
      q: "Can you work with my current site?",
      a: "Yes. Repair is the first option when the foundation is sound. If the site is too far gone, I explain why a rebuild is the cheaper path.",
    },
    {
      id: "where",
      q: "Do you only work in St. Louis?",
      a: "The shop is in Florissant. Most work is remote, so St. Charles, nearby counties, and the Metro East are fine.",
    },
    {
      id: "own",
      q: "Who owns the website and the domain?",
      a: "You do. The domain stays in your name, and the content and code are exportable.",
    },
  ];

  let openId = $state(items[0].id);

  function toggle(id: string) {
    openId = openId === id ? "" : id;
  }
</script>

<section class="faq wrap" data-spy="Questions" id="questions" aria-labelledby="faq-heading">
  <h2 id="faq-heading">Questions before you send the site</h2>
  <div class="list">
    {#each items as item}
      <div class="item">
        <h3>
          <button type="button" aria-expanded={openId === item.id} aria-controls={`faq-${item.id}`} onclick={() => toggle(item.id)}>
            {item.q}
          </button>
        </h3>
        {#if openId === item.id}
          <p id={`faq-${item.id}`}>{item.a}</p>
        {/if}
      </div>
    {/each}
  </div>
</section>

<style>
  .faq { padding: 2rem 0 1rem; }
  .list { border-top: 1px solid var(--border-strong); }
  .item { border-bottom: 1px solid var(--border-subtle); }
  h3 { margin: 0; }
  button {
    width: 100%;
    min-height: 48px;
    padding: 0.75rem 0;
    border: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
    font-family: var(--font-display);
    font-size: 1.3rem;
    letter-spacing: -0.03em;
    text-align: left;
    cursor: pointer;
  }
  p { margin: 0 0 0.9rem; color: var(--text-muted); }
</style>
