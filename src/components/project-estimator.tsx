"use client";

import { useMemo, useRef, useState } from "react";

import {
  estimatorQuestions,
  primaryEstimateLine,
  scoreEstimate,
  studio,
  type EstimatorAnswers,
  type EstimatorLine,
} from "@/lib/studio-data";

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

export function ProjectEstimator() {
  const [answers, setAnswers] = useState<EstimatorAnswers>({});
  const resultRef = useRef<HTMLDivElement>(null);
  const answered = Object.keys(answers).length;
  const totals = useMemo(() => scoreEstimate(answers), [answers]);
  const line = primaryEstimateLine(totals);
  const result = resultCopy[line];
  const complete = answered === estimatorQuestions.length;
  const hasSite = totals.rehab > 0;
  const price =
    line === "launch"
      ? "$1,200 fixed"
      : line === "rehab"
        ? "$900–$1,600"
        : line === "none"
          ? "Nothing to do"
          : "Depends — ask me";
  const duration = line === "launch" ? "1–2 days" : line === "rehab" ? "3–6 days" : "—";

  const inquirySubject = "Website project inquiry — Web Rehab STL";
  const inquiryBody = [
    "Hi Jake,",
    "",
    "I used the project estimator on Web Rehab STL and would like to talk through the next step.",
    "",
    ...estimatorQuestions.map((question) => `${question.ask}\n${answers[question.id] ?? "Not answered"}`),
    "",
    `Suggested starting point: ${result.label}`,
    `Indicative scope price: ${price}`,
    "",
    "Business name:",
    "Current website (if any):",
    "Best way and time to reach me:",
    "",
    "Thanks!",
  ].join("\n");
  const inquiryHref = `mailto:${studio.email}?subject=${encodeURIComponent(inquirySubject)}&body=${encodeURIComponent(inquiryBody)}`;

  const included = complete && line !== "none"
    ? [
        {
          title: result.label,
          note: result.result,
          talk: false,
        },
        {
          title: "Showing up when people search",
          note: "Included with anything I build. The pages and listings that make you come up for your trade nearby.",
          talk: false,
        },
        ...(totals.systems > 0
          ? [
              {
                title: "Bookings, quotes and payments",
                note: "Quoted separately, because it depends what you already use. I will not put a number on it until I have seen it.",
                talk: true,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="estimator">
      <form
        className="est-form"
        onChange={(event) => {
          const form = event.currentTarget;
          const data = new FormData(form);
          const next: EstimatorAnswers = {};
          for (const question of estimatorQuestions) {
            const answer = data.get(question.id);
            if (typeof answer === "string" && answer) next[question.id] = answer;
          }
          setAnswers(next);
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (complete) resultRef.current?.focus();
        }}
      >
        <p className="est__tally" aria-live="polite">
          {complete ? "All answered — your next step is ready." : `${answered} of ${estimatorQuestions.length} answered`}
        </p>
        {estimatorQuestions.map((question, index) => (
          <fieldset className="est__q" key={question.id}>
            <legend>
              <span className="est__n">{String(index + 1).padStart(2, "0")}</span>
              {question.ask}
            </legend>
            {"help" in question && question.help && (
              <p className="est__help">{question.help}</p>
            )}
            <div className="est__opts">
              {question.options.map((option) => (
                <label className="est__opt" key={option.label}>
                  <input
                    type="radio"
                    name={question.id}
                    value={option.label}
                    required
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <button className="btn est-go" type="submit" disabled={!complete}>
          Show my next step
        </button>
      </form>

      <div
        className="est-out"
        ref={resultRef}
        tabIndex={-1}
        role="region"
        aria-labelledby="est-scope"
        hidden={!complete}
      >
        <div className="est__head">
          <p className="eyebrow">Your starting point</p>
          <h3 className="h3" id="est-scope">
            {result.eyebrow} — {result.label}
          </h3>
          <p className="muted">{result.result}</p>
        </div>
        <dl className="est__figures">
          <div>
            <dt>Indicative project price</dt>
            <dd>
              {price}
              {totals.systems > 0 && line !== "systems" && (
                <span className="est__plus"> + bookings</span>
              )}
            </dd>
          </div>
          <div>
            <dt>Typical timeline</dt>
            <dd>{duration}</dd>
          </div>
        </dl>
        {included.length > 0 && (
          <ul className="est__list">
            {included.map((item) => (
              <li className={`est__item${item.talk ? " est__item--talk" : ""}`} key={item.title}>
                <strong>{item.title}</strong>
                <span>{item.note}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="est__caveat">
          {line === "none"
            ? "That is good news. If you still want a second opinion, send the address and I will tell you honestly if anything needs attention."
            : `This is a starting estimate from your answers, not a final quote. I will review the actual site and confirm the scope and price before any work begins.${hasSite ? " If the old site is on a platform that has shut down, the rebuild may take longer." : line === "launch" ? " The timeline starts once I have the details and content needed to build." : ""}`}
        </p>
        <div className="hero-actions est-result-actions">
          <a className="btn btn-lg" href={inquiryHref}>
            Email Jake with my answers
          </a>
          <p className="form-note">Your answers are added to an email draft on your device. Nothing is submitted or stored by this estimator.</p>
        </div>
      </div>
    </div>
  );
}
