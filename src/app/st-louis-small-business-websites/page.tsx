import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import { WebsiteAuditForm } from "@/components/website-audit-form";
import { studio } from "@/lib/studio-data";

export const metadata: Metadata = {
  title: "St. Louis Website Design for Small Businesses",
  description:
    "Independent website design, repairs, and local-search foundations for small businesses in St. Louis, Florissant, St. Charles County, and Metro East. Clear scope and direct contact.",
  alternates: { canonical: "/st-louis-small-business-websites" },
  openGraph: {
    title: "St. Louis Website Design for Small Businesses | Web Rehab STL",
    description:
      "Practical websites and website repairs for local businesses. Work directly with an independent developer based in Florissant, Missouri.",
    url: "https://webrehabstl.com/st-louis-small-business-websites",
    type: "website",
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: studio.name,
  url: "https://webrehabstl.com/st-louis-small-business-websites",
  email: studio.email,
  description:
    "Website design, website repair, and local search foundations for owner-run small businesses in the St. Louis region.",
  areaServed: [
    { "@type": "City", name: "Florissant" },
    { "@type": "City", name: "St. Louis" },
    { "@type": "AdministrativeArea", name: "St. Louis County" },
    { "@type": "AdministrativeArea", name: "St. Charles County" },
    { "@type": "AdministrativeArea", name: "Metro East Illinois" },
  ],
  serviceType: ["Small business website design", "Website repair", "Local search optimization"],
};

export default function StLouisSmallBusinessWebsitesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero audit-hero" aria-labelledby="local-hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="chip"><span className="dot" aria-hidden="true" />Florissant-based · Serving the St. Louis region</span>
              <h1 className="display" id="local-hero-title">
                A better website for your
                <span className="display-accent"> St. Louis small business.</span>
              </h1>
              <p className="lede">
                Your website should make it easy for nearby customers to understand what you do, trust your business, and take the next step. I design and repair practical websites for local owners — without the agency handoffs.
              </p>
              <div className="hero-actions">
                <a className="btn btn-lg" href="#website-review">Request a website review</a>
                <a className="btn btn-lg btn-ghost" href="#services">What I can improve</a>
              </div>
              <p className="form-note">New websites start at <strong>$1,200</strong>. Repairs and modernization are typically <strong>$900–$1,600</strong>.</p>
            </div>
            <aside className="card hero-proof">
              <p className="eyebrow">Direct, local, straightforward</p>
              <h2 className="h3">One developer. A clear scope. A site you own.</h2>
              <p className="muted">Talk directly with Jake in Florissant. Know what is included and what it costs before work begins.</p>
              <ul className="local-points">
                <li>Mobile-friendly pages that explain your services clearly</li>
                <li>Visible calls to call, book, or request a quote</li>
                <li>Local-search foundations and accurate business details</li>
                <li>Your domain, content, and accounts stay yours</li>
              </ul>
            </aside>
          </div>
        </section>

        <section className="section" id="services" aria-labelledby="services-title">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Built around local customers</span>
              <h2 className="h2" id="services-title">Fix the things that cost you trust — or the next inquiry.</h2>
              <p className="lede">A website does not need every feature. It needs to answer the right questions and make the next step obvious.</p>
            </div>
            <div className="local-service-grid">
              <article className="local-service-card">
                <span className="eyebrow">01 · First impression</span>
                <h3>Make the business look as good online as it is in person.</h3>
                <p>Clear service pages, useful photos, readable layouts, and a mobile experience customers can actually use.</p>
              </article>
              <article className="local-service-card">
                <span className="eyebrow">02 · Local visibility</span>
                <h3>Give search engines and customers clear information.</h3>
                <p>Helpful page titles, service and location content, structured business details, and links to the right contact channels. No ranking guarantees.</p>
              </article>
              <article className="local-service-card">
                <span className="eyebrow">03 · More useful inquiries</span>
                <h3>Make it simple to call, book, or ask for a quote.</h3>
                <p>Prominent contact paths and, when the project needs them, booking, quote, account, or payment workflows.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section band" aria-labelledby="process-title">
          <div className="wrap local-process">
            <div>
              <span className="eyebrow">A practical starting point</span>
              <h2 className="h2" id="process-title">Start with what is not working.</h2>
              <p className="lede">Send me the current website and the problem you want solved. I will look at the public-facing experience and reply with the most useful next step. If a rebuild is unnecessary, I will say so.</p>
            </div>
            <div className="local-process__steps">
              <div><b>01</b><span><strong>You send the site</strong>Share the URL and the issue you are seeing.</span></div>
              <div><b>02</b><span><strong>I review the basics</strong>Clarity, mobile usability, contact paths, and local-search fundamentals.</span></div>
              <div><b>03</b><span><strong>You get a clear next step</strong>A short recommendation and, if work makes sense, a defined scope and price.</span></div>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="areas-title">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Local service area</span>
              <h2 className="h2" id="areas-title">Based in Florissant. Working across the St. Louis area.</h2>
              <p className="lede">Local meetings can be arranged where practical. Remote projects are also welcome.</p>
            </div>
            <div className="local-area-groups">
              {studio.areas.map((area) => (
                <div className="area-group" key={area.name}>
                  <h3 className="area-group__label">{area.name}</h3>
                  <div className="areas">{area.places.map((place) => <span className="area" key={place}>{place}</span>)}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section band" id="website-review" aria-labelledby="review-title">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Request a website review</span>
              <h2 className="h2" id="review-title">Tell me what is happening with your website.</h2>
              <p className="lede">A few details help me understand the business and what you want fixed. There is no commitment and no automatic submission.</p>
            </div>
            <WebsiteAuditForm />
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div className="stack">
            <a className="brand" href="/" aria-label="Web Rehab STL home">Web Rehab STL</a>
            <p>Jake · Florissant, Missouri</p>
            <a href={`mailto:${studio.email}`}>{studio.email}</a>
          </div>
          <div className="stack">
            <strong>More information</strong>
            <a href="/">Main website</a>
            <a href="/website-audit">Request a website audit</a>
          </div>
        </div>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
    </>
  );
}
