"use client";

import { useState, type FormEvent } from "react";

import { studio } from "@/lib/studio-data";

const focusOptions = [
  "My website looks dated or does not work well on phones",
  "Something is broken, slow, or difficult to update",
  "People are not finding me in local searches",
  "Visitors are not calling, booking, or requesting quotes",
  "I need a new website",
  "I am not sure — I want a second opinion",
];

export function WebsiteAuditForm() {
  const [business, setBusiness] = useState("");
  const [website, setWebsite] = useState("");
  const [name, setName] = useState("");
  const [focus, setFocus] = useState(focusOptions[0]);
  const [contact, setContact] = useState("");
  const [details, setDetails] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = `Website review request — ${business.trim()}`;
    const body = [
      `Hi ${studio.founder},`,
      "",
      "I'd like to request a review of my business website.",
      "",
      `Business: ${business.trim()}`,
      `Website: ${website.trim()}`,
      `Contact name: ${name.trim() || "Not provided"}`,
      `Best way to reach me: ${contact.trim() || "Reply to this email"}`,
      `Main concern: ${focus}`,
      "",
      "What I would like you to look at:",
      details.trim() || "Please take a general look and let me know what you would improve first.",
      "",
      "Thanks!",
    ].join("\n");

    window.location.href = `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="audit-form" onSubmit={handleSubmit}>
      <div className="audit-form__grid">
        <label className="audit-field">
          <span>Business name <b aria-hidden="true">*</b></span>
          <input
            autoComplete="organization"
            name="business"
            value={business}
            onChange={(event) => setBusiness(event.target.value)}
            placeholder="Your business"
            required
          />
        </label>
        <label className="audit-field">
          <span>Website address <b aria-hidden="true">*</b></span>
          <input
            autoComplete="url"
            name="website"
            type="url"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            placeholder="https://yourwebsite.com"
            required
          />
        </label>
        <label className="audit-field">
          <span>Your name</span>
          <input
            autoComplete="name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Who should I ask for?"
          />
        </label>
        <label className="audit-field">
          <span>Best way to reach you</span>
          <input
            autoComplete="tel"
            name="contact"
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder="Phone number or preferred email"
          />
        </label>
      </div>
      <label className="audit-field">
        <span>What is the biggest issue?</span>
        <select name="focus" value={focus} onChange={(event) => setFocus(event.target.value)}>
          {focusOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label className="audit-field">
        <span>Anything else I should know? <small>Optional</small></span>
        <textarea
          name="details"
          rows={4}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          placeholder="For example: customers cannot find the phone number, the site is hard to use on mobile, or a page stopped working."
        />
      </label>
      <div className="audit-form__submit">
        <button className="btn btn-lg" type="submit">Prepare my website review request</button>
        <p className="form-note">
          This opens an email draft addressed to {studio.email}. Your answers stay in this browser until you choose to send that email.
        </p>
      </div>
    </form>
  );
}
