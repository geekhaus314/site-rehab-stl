<script lang="ts">
  import {
    estimatorQuestions,
    primaryEstimateLine,
    scoreEstimate,
    type EstimatorAnswers,
    type EstimatorLine,
  } from "../lib/studio-data";
  import { formatPrice, tiers, type TierId } from "../lib/tiers";

  let answers = $state<EstimatorAnswers>({});
  let step = $state(0);

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    const next: EstimatorAnswers = {};
    for (const question of estimatorQuestions) {
      const value = params.get(question.id);
      if (value && question.options.some((option) => option.label === value)) {
        next[question.id] = value;
      }
    }
    answers = next;
    const firstOpen = estimatorQuestions.findIndex((question) => !next[question.id]);
    step = firstOpen === -1 ? estimatorQuestions.length : firstOpen;
  }

  function writeUrl(next: EstimatorAnswers) {
    const url = new URL(window.location.href);
    for (const question of estimatorQuestions) {
      if (next[question.id]) url.searchParams.set(question.id, next[question.id]);
      else url.searchParams.delete(question.id);
    }
    history.replaceState({}, "", url);
  }

  function choose(id: string, label: string) {
    const next = { ...answers, [id]: label };
    answers = next;
    writeUrl(next);
    const index = estimatorQuestions.findIndex((question) => question.id === id);
    step = Math.min(index + 1, estimatorQuestions.length);
  }

  function reset() {
    answers = {};
    step = 0;
    writeUrl({});
  }

  $effect(() => {
    readUrl();
  });

  const complete = $derived(estimatorQuestions.every((question) => answers[question.id]));
  const line = $derived(complete ? primaryEstimateLine(scoreEstimate(answers)) : null);

  function tierFor(result: EstimatorLine, current: EstimatorAnswers): TierId | null {
    if (result === "none") return null;
    if (result === "launch") return "rebuild-lite";
    if (result === "systems") return "booking-capture";
    if (result === "visibility") return "speed-seo";
    const working = current.working || "";
    if (working === "They cannot call or book from it") return "booking-capture";
    if (working === "It takes people somewhere else entirely") return "rebuild-lite";
    return "speed-seo";
  }

  const tier = $derived(line ? tiers.find((item) => item.id === tierFor(line, answers)) ?? null : null);
</script>

<section class="estimator" aria-labelledby="estimator-heading">
  <h2 id="estimator-heading">Answer four questions. The posted rate updates.</h2>
  <p class="lede">No email and no phone number. This points at a posted rate. The quote comes after I have looked at the site.</p>

  <ol class="questions">
    {#each estimatorQuestions as question, index}
      <li class:active={step === index || Boolean(answers[question.id])}>
        <p class="ask"><span class="tabular">0{index + 1}</span> {question.ask}</p>
        {#if question.help}<p class="help">{question.help}</p>{/if}
        <div class="need-list" role="group" aria-label={question.ask}>
          {#each question.options as option}
            <button
              type="button"
              class="need"
              aria-pressed={answers[question.id] === option.label}
              onclick={() => choose(question.id, option.label)}
            >
              {option.label}
            </button>
          {/each}
        </div>
      </li>
    {/each}
  </ol>

  <div class="out" aria-live="polite">
    {#if complete && line === "none"}
      <p class="result-name">Nothing to fix from these answers</p>
      <p>If something still feels off, run the checkup. I will say so if the site is doing its job.</p>
      <p><a class="btn btn-primary" href="/#checkup">Run the checkup</a></p>
    {:else if complete && tier}
      <p class="result-name">{tier.name}</p>
      {#if tier.callout}<p class="callout">{tier.callout}</p>{/if}
      <p><span class="tabular">{tier.turnaround}</span>, <span class="price">{formatPrice(tier.price)}</span></p>
      <p>{tier.summary}</p>
      <p><a class="btn btn-primary" href={`/contact?tier=${tier.id}`}>Request {tier.name}</a></p>
    {:else}
      <p>Answer all four questions. The ticket stays blank until you do.</p>
    {/if}
    {#if Object.keys(answers).length}
      <p><button class="btn-text" type="button" onclick={reset}>Clear the answers</button></p>
    {/if}
  </div>
</section>

<style>
  .estimator { padding: 1.5rem 0 0.5rem; }
  .questions { list-style: none; margin: 1rem 0; padding: 0; border-top: 1px solid var(--border-strong); }
  .questions li { padding: 1rem 0; border-bottom: 1px solid var(--border-subtle); }
  .ask { margin: 0 0 0.35rem; font-family: var(--font-display); font-size: 1.3rem; letter-spacing: -0.03em; }
  .help { margin: 0 0 0.6rem; color: var(--text-muted); }
  .need-list { display: flex; flex-wrap: wrap; gap: 0.55rem; }
  .need {
    min-height: 44px;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--border-strong);
    border-radius: 2px;
    background: var(--bg-surface);
    color: var(--text);
    font: inherit;
    cursor: pointer;
    transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .need[aria-pressed="true"] {
    background: var(--signal);
    border-color: var(--signal);
    color: var(--signal-ink);
  }
  .out { border-top: 1px solid var(--border-strong); padding-top: 0.9rem; }
  .result-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.7rem;
    letter-spacing: -0.03em;
  }
  .callout { margin: 0.25rem 0; font-family: var(--font-mono); color: var(--signal-text); }
</style>
