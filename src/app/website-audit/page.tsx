import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import { WebsiteAuditForm } from "@/components/website-audit-form";
import { studio } from "@/lib/studio-data";

export const metadata: Metadata = {
  title: "Request a Website Audit",
  description:
    "Ask Web Rehab STL for a practical review of your business website. Share your URL and the issue; get a clear recommendation for what to improve first.",
  alternates: { canonical: "/website-audit" },
  openGraph: {
    title: "Request a Website Audit | Web Rehab STL",
    description: "Send your website and tell Jake what is not working. Get a practical next step, without a sales funnel or automatic data submission.",
    url: "https://webrehabstl.com/website-audit",
    type: "website",
  },
};

export default function WebsiteAuditPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero audit-hero" aria-labelledby="audit-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="chip"><span className="dot" aria-hidden="true" />A direct review from a local developer</span>
              <h1 className="display" id="audit-title">
                Find out what is holding
                <span className="display-accent"> your website back.</span>
              </h1>
              <p className="lede">
                Send the public website address and tell me what is frustrating you. I will review the first-impression basics and reply with the most useful next step — whether that is a small fix, a clearer page, or a larger rebuild.
              </p>
              <p className="form-note">No ranking promises. No pressure to rebuild a site that only needs a repair.</p>
            </div>
            <aside className="card hero-proof">
              <p className="eyebrow">What I look at first</p>
              <ul className="local-points">
                <li>Can a new visitor tell what you do and where you work?</li>
                <li>Is the site easy to read and use on a phone?</li>
                <li>Can someone call or request a quote without hunting?</li>
                <li>Are the page titles and business details clear?</li>
                <li>Are there obvious broken pages or slow-loading elements?</li>
              </ul>
            </aside>
          </div>
        </section>
        <section className="section band" aria-labelledby="audit-form-title">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Start here</span>
              <h2 className="h2" id="audit-form-title">Send me the website and the problem.</h2>
              <p className="lede">The form prepares an email on your device. Nothing reaches me until you review and send it.</p>
            </div>
            <WebsiteAuditForm />
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div className="stack">
            <strong>{studio.name}</strong>
            <p>{studio.founder} · {studio.city}, Missouri</p>
            <a href={`mailto:${studio.email}`}>{studio.email}</a>
          </div>
          <div className="stack">
            <a href="/">Back to the main website</a>
            <a href="/st-louis-small-business-websites">St. Louis small-business websites</a>
          </div>
        </div>
      </footer>
    </>
  );
}
