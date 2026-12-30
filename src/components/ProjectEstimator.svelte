<script lang="ts">
  import {
    estimatorQuestions,
    primaryEstimateLine,
    scoreEstimate,
    type EstimatorAnswers,
    type EstimatorLine,
  } from "../lib/studio-data";

  const resultCopy: Record<EstimatorLine, { eyebrow: string; label: string; result: string }> = {
    rehab: {
      eyebrow: "Fix",
      label: "A site that works",
      result: "A site you are not embarrassed to text a customer.",
    },
    launch: {
      eyebrow: "New",
      label: "A new site",
      result: "A first impression that gets you the call.",
    },
    visibility: {
      eyebrow: "Found",
      label: "Showing up when people search",
      result: "People searching your trade find you.",
    },
    systems: {
      eyebrow: "Work",
      label: "Bookings, quotes and payments",
      result: "Work comes in without you chasing it.",
    },
    none: {
      eyebrow: "No job",
      label: "Nothing to fix",
      result: "Your website is doing its job.",
    },
  };

  let answers = $state<EstimatorAnswers>({});
  let showResult = $state(false);

  const answered = $derived(Object.keys(answers).length);
  const totals = $derived(scoreEstimate(answers));
  const line = $derived(primaryEstimateLine(totals));
  const result = $derived(resultCopy[line]);
  const complete = $derived(answered === estimatorQuestions.length);
  const hasSite = $derived(totals.rehab > 0);
  const price = $derived(
    line === "launch"
      ? "$1,200 fixed"
      : line === "rehab"
        ? "$900–$1,600"
        : line === "none"
          ? "Nothing to do"
          : "Depends — ask me",
  );
  const duration = $derived(line === "launch" ? "1–2 days" : line === "rehab" ? "3–6 days" : "—");

  function onChange(event: Event) {
    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const next: EstimatorAnswers = {};
    for (const question of estimatorQuestions) {
      const answer = data.get(question.id);
      if (typeof answer === "string" && answer) next[question.id] = answer;
    }
    answers = next;
    showResult = false;
  }

  function onSubmit(event: Event) {
    event.preventDefault();
    if (complete) showResult = true;
  }
</script>

<div class="estimator">
  <form class="est-form" onchange={onChange} onsubmit={onSubmit}>
    <p class="est__tally" aria-live="polite">
      {complete ? "" : `${answered} of ${estimatorQuestions.length} answered`}
    </p>
    {#each estimatorQuestions as question, index}
      <fieldset class="est__q">
        <legend>
          <span class="est__n">{String(index + 1).padStart(2, "0")}</span>
          {question.ask}
        </legend>
        {#if "help" in question && question.help}
          <p class="est__help">{question.help}</p>
        {/if}
        <div class="est__opts">
          {#each question.options as option}
            <label class="est__opt">
              <input type="radio" name={question.id} value={option.label} required />
              <span>{option.label}</span>
            </label>
          {/each}
        </div>
      </fieldset>
    {/each}
    <button class="btn btn-primary" type="submit" disabled={!complete}>Show me</button>
  </form>

  {#if showResult && complete}
    <div class="est-out" role="region" aria-labelledby="est-scope">
      <p class="eyebrow">Where you land</p>
      <h3 id="est-scope">{result.eyebrow} — {result.label}</h3>
      <p class="muted">{result.result}</p>
      <dl class="est__figures">
        <div>
          <dt>Cost</dt>
          <dd>
            {price}
            {#if totals.systems > 0 && line !== "systems"}
              <span class="est__plus"> + bookings</span>
            {/if}
          </dd>
        </div>
        <div>
          <dt>How long</dt>
          <dd>{duration}</dd>
        </div>
      </dl>
      {#if line !== "none"}
        <ul class="est__list">
          <li>
            <strong>{result.label}</strong>
            <span>{result.result}</span>
          </li>
          <li>
            <strong>Showing up when people search</strong>
            <span>Included with anything I build. The pages and listings that make you come up for your trade nearby.</span>
          </li>
          {#if totals.systems > 0}
            <li>
              <strong>Bookings, quotes and payments</strong>
              <span>Quoted separately, because it depends what you already use. I will not put a number on it until I have seen it.</span>
            </li>
          {/if}
        </ul>
      {/if}
      <p class="est__caveat">
        {#if line === "none"}
          Send the address anyway. I would rather tell you it is fine than take money for it.
        {:else}
          Roughly, from four answers. The real number is after I have looked at your site — and it will not go up.{hasSite
            ? " Longer if the old site was built somewhere that has since shut."
            : line === "launch"
              ? " Most of that is me waiting on your details, not me working."
              : ""}
        {/if}
      </p>
      <a class="btn btn-ghost" href="/#checkup">Get the free checkup</a>
    </div>
  {/if}
</div>

<style>
  .estimator {
    display: grid;
    gap: 1.25rem;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
    align-items: start;
  }
  .est-form { display: grid; gap: 1rem; }
  .est__q {
    border: 0;
    border-top: 1px solid var(--border);
    padding: 1rem 0 0;
    margin: 0;
  }
  .est__q legend {
    font-weight: 650;
    display: flex;
    gap: 0.6em;
    align-items: baseline;
  }
  .est__n { color: var(--accent); font-size: 0.8rem; }
  .est__help { margin: 0.4rem 0 0; color: var(--text-muted); font-size: 0.85rem; }
  .est__opts { display: grid; gap: 0.4rem; margin-top: 0.7rem; }
  .est__opt {
    display: flex;
    gap: 0.7em;
    align-items: flex-start;
    padding: 0.7em 0.9em;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm, 4px);
    cursor: pointer;
  }
  .est__opt:has(input:checked) {
    border-color: var(--accent);
    background: color-mix(in srgb, var(--accent) 10%, transparent);
  }
  .est__tally { margin: 0; color: var(--text-muted); font-size: 0.85rem; }
  .est-out {
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    padding: 1.1rem;
    background: var(--bg-elevated);
  }
  .est-out h3 { margin: 0.3rem 0 0.4rem; }
  .muted, .est__caveat, .est__plus { color: var(--text-muted); }
  .est__figures {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin: 1rem 0;
    padding: 0.8rem 0;
    border-block: 1px solid var(--border);
  }
  .est__figures dt {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
  .est__figures dd { margin: 0.3rem 0 0; font-size: 1.25rem; font-weight: 700; }
  .est__list { list-style: none; padding: 0; display: grid; gap: 0.7rem; }
  .est__list li { display: grid; gap: 0.2rem; padding-left: 0.8rem; border-left: 2px solid var(--accent); }
  .est__list span { color: var(--text-muted); font-size: 0.85rem; }
  .est__caveat { font-size: 0.85rem; }
  @media (max-width: 900px) {
    .estimator { grid-template-columns: 1fr; }
  }
</style>
