# Anti-slop rules for Web Rehab STL

This file records the rules adopted for this site and a harsh audit of the branch as it stood before the pwn4g3 rework. The research report at `/cursor/stores/bot/anti-slop/research-report.md` was written for a different client. Only its general finding is used here: there are two waves of slop. Wave 1 is purple gradients, glass, and shadowed cards. Wave 2 is what a model produces after it is told to avoid wave 1: cream paper, a display serif, one deep accent, workshop or editorial costume, and "honest mechanic" copy. Removing tells is the floor. Personality has to come from facts only this owner has, with one idea running the page.

The one idea for this site: **measure the site, then fix what the measurement finds.** The checkup is the job. Rates, trust, and contact are what happens after the measurement.

## Sources read

Rule files, not only READMEs:

- Leonxlnx/taste-skill: `skills/taste-skill/SKILL.md`, `references/copy-tells.md`
- pbakaus/impeccable: `plugin/skills/impeccable/SKILL.md`, `reference/craft-floor.md`
- Nutlope/hallmark: `skills/hallmark/SKILL.md`, `references/gates.md`
- blader/humanizer: `SKILL.md`
- hardikpandya/stop-slop: `SKILL.md`
- yetone/kill-ai-slop: `skill/SKILL.md`, `references/taxonomy.md`, `scripts/scan.mjs`
- conorbronsdon/avoid-ai-writing: `docs/pattern-examples.md`, `SKILL.md`
- funboy322/avoid-ai-design: `SKILL.md`, `references/ai-tells-catalog.md`, `scripts/detect.mjs`
- petergyang/no-ai-slop: `skills/no-ai-slop/SKILL.md`
- dmmulroy/anti-slop: `README.md`, `skills/install-anti-slop/SKILL.md` (Oxlint code rules, not a visual system)
- miqdadbadjuber/anti-slop: `antislop.md`, `GUIDE.md`
- erkamyaman/unslop-anything: `docs/detector.md`, `README.md`

Jake's own portfolio, `geekhaus314/pwnhaus`, is the visual source for the rework. Where pwn4g3 uses a banned pattern (hire pill, drop-shadow cards, glow), this site takes the near-black ground, crimson accent, working terminal, and ticker, and leaves those banned patterns behind.

## Rules adopted

### Visual

| Rule | Source |
| --- | --- |
| No purple, indigo, or violet gradient, and no gradient-clipped headline. | kill-ai-slop 01-02; Hallmark 2a; avoid-ai-design |
| No glass, backdrop-filter, or glow used as atmosphere. | kill-ai-slop 06, 19; Impeccable craft floor; Hallmark 29 |
| No card drop-shadow soup. Separate surfaces with a hairline or a tonal band. | kill-ai-slop 20; craft config; Impeccable |
| Radius stays at 4px or less. | craft config; kill-ai-slop 19 |
| Do not land on the wave-2 uniform: cream paper, display serif, one terracotta accent, workshop receipt costume. | kill-ai-slop 35; Hallmark 65; avoid-ai-design SD; research report |
| Near-black plus crimson is allowed here because it is Jake's own pwn4g3 palette, not a category default chosen for "a repair shop." | pwnhaus `src/app.css`, `themes.ts`; Impeccable "the brief wins" |
| Inter is allowed as the display face only because pwn4g3 uses it. It is not a free choice. | kill-ai-slop 33; Hallmark 1; pwnhaus |
| One italic serif word is allowed once, in the home hero, because that is Jake's pwn4g3 headline system. It is not repeated on every heading. | pwnhaus hero; kill-ai-slop 07; Hallmark 38i. Exception recorded because the brief names his system. |
| No decorative status dots, emoji icons, or pill spam. | kill-ai-slop 15, 16, 23 |
| Locker art stays, because Jake approved that theme. It is one theme, not the default. | owner exception already recorded |

### Layout

| Rule | Source |
| --- | --- |
| No kicker or eyebrow above a heading unless the line adds a fact the heading does not already say. | Impeccable craft floor ban; Hallmark 54; kill-ai-slop 10; taste-skill |
| Number a sequence only when the order is real. Do not stamp 01/02/03 on parallel sections. | kill-ai-slop 30; Impeccable; Hallmark |
| No stat strip of big numerals over tiny labels. A real price belongs in the sentence or the rate row that uses it. | kill-ai-slop 29; taste-skill copy-stat-strip; Impeccable hero-metric ban |
| No middle-dot meta strings (`A · B · C`). | Hallmark 63; unslop-anything; avoid-ai-design |
| The hero states who Jake is, what the checkup does, and the next action. | taste-skill; Hallmark 44b |
| Sections should not all share one anatomy. | Hallmark 9; taste-skill |
| Split hero with a terminal is allowed only because the terminal runs the real checkup. A decorative terminal frame is not. | Hallmark 47b; kill-ai-slop 34 |

### Motion

| Rule | Source |
| --- | --- |
| Motion is 120-240ms, and only on color, background, border, opacity, or transform. | craft config; kill-ai-slop 26 |
| No `transition: all`, no hover scale on cards, no perpetual pulse. | Hallmark 10a, 11; unslop-anything |
| A ticker that moves longer than 5 seconds needs a reduced-motion stop and a pause. | Hallmark 18; craft config |
| One authored motion moment. The checkup result appearing is that moment. | Impeccable craft floor |

### Copy

| Rule | Source |
| --- | --- |
| No banned hype words, no exclamation marks, no "not just X, it's Y". | craft config; stop-slop; no-ai-slop; humanizer |
| No virtue words about the shop: honest, quietly, genuine, simply. | taste-skill copy-virtue |
| Portability test: if a line could sit on another St. Louis web shop unchanged, rewrite it with a fact. | no-ai-slop; Hallmark |
| Facts only: Jake Viefhaus, Florissant, phone (636) 448-3574, the real checkup, posted prices $249 / $549 / $895 / $1,295, live project URLs already on the work page. Education facts come from his resume in pwnhaus: Colorado Technical University, B.S. Computer Science / Cybersecurity Engineering, enrolled December 2025; Webster University incoming Spring 2027. Do not publish GPA. The resume file itself says GPA is volatile. | user brief; pwnhaus `src/lib/data/resume.ts` |
| No invented reviews, years in business, or response-time promises. | Hallmark 46a; taste-skill |
| Headings carry a fact. Avoid two-fragment slogan headings and pull-quote closers. | taste-skill; stop-slop |
| First person is allowed because the live site and this branch already speak as Jake. Keep it plain. | humanizer: match the writer's sample |

### Code

| Rule | Source |
| --- | --- |
| No fake success. Forms post to a real endpoint and show the real failure. | Hallmark 70; unslop-anything |
| No placeholder copy, lorem, or TODO standing in for a feature. | craft config; taste-skill residue |
| dmmulroy/anti-slop is an Oxlint plugin for TypeScript evidence rules. This repo has no Oxlint setup, so those rules are not installed. The scanner that does run here is kill-ai-slop, plus avoid-ai-design and unslop-anything. | dmmulroy/anti-slop README |
| Scanner hits are leads. Confirm each one. A detection string inside the audit engine is not page copy. | kill-ai-slop SKILL.md |

## Self-audit of this branch before the rework

Judged harshly. The last passes still read as AI-made.

### Wave 1 still present

- Leftover Next files under `src/app/` still contain glow shadows, hover scale, status dots, and pulse. They are not in the Astro build, but they are still in the repo and the scanners flag them.
- Theme FX still draws scanlines, a cyan grid, and a blueprint grid with repeating gradients. kill-ai-slop flags those as atmosphere. Blueprint was later retired; a stored `blueprint` choice now maps to the BIOS theme.
- Paper theme still uses a dotted paper texture. That is a material choice, but it sits next to the workshop look.

### Wave 2, including PRs #13 and #14

The workshop rebuild replaced glass and a Three.js hero with a "rate sheet / work order / receipt" costume. That is the second wave.

- Kickers on nearly every page: "Services / four tickets", "Trust / written down", "Contact / say the broken part", "Work / named as it is", "Privacy / short sheet", "Rate sheet / four jobs only", "Scope slip / four questions". These restate the heading. Impeccable bans the kicker outright.
- Middle-dot place lines: "St. Louis · St. Charles · Florissant" in the hero, footer, and contact page.
- Workshop nouns used as decoration: intake slip, scope slip, ticket, rate sheet, work order, "night shift / day job". Some of those words describe a real quote process. Stacked on every section, they become a costume.
- Print-corner marks on every page. Decorative rules with no job.
- Fraunces as the display face on the pre-rework branch. Fraunces is in the tasteful free-font cluster named by avoid-ai-design.
- Paper theme cream `#f5f1e8` plus a deep accent. Hallmark gate 65 names that cluster.
- "Honest" appears in services copy: "the cheaper honest path". Taste-skill bans virtue words about the shop.
- Epigraphs that sound like pull quotes: "A locked door is still a door." "A promise that is not written down is only a mood."
- Locker theme adds a second costume on top of the first: generated locker doors, handwritten lyrics, tape. Jake approved the art. The lyrics and the workshop sheet together still read as a styled theme pack, not as a repair shop in Florissant.
- Sample ledger on the home hero is labeled "not your report" and lists invented example failures. It is a mock diagnostic, not a measured site.

### The unfinished pwn4g3 pass made the problem worse

The partial rework copied pwn4g3's surface and then stamped the same accent on every heading.

- Hero italic: "lose calls." Allowed once if it stays only on the hero. The same pass then put italics on every h2: "then a rate.", "not promises", "written down.", "then the repair." That is the template, not Jake's system. pwn4g3 uses the italic in the hero and in a few section heads, but repeating it on every heading is the wave-2 tell.
- Stat strip: 04 posted rates, 03 live sites, 30 day warranty, $249 starts at. The numbers are real. The strip is still the invented-stat layout. kill-ai-slop 29 and taste-skill both flag the row even when a figure is true, unless the number sits in the sentence that uses it.
- Section markers 01-04 on estimator, checkup, rates, and work order. Only the work order is a real sequence.
- Ticker repeats the four rate names with middle dots. pwn4g3 has a ticker. A ticker of the same four services the rate sheet already lists is an echo.
- Theme chips set in tracked capitals. Hallmark 67 and unslop-anything flag tracked-caps labels.
- Terminal title bar in tracked capitals. The terminal itself is justified only if `checkup <url>` runs the real scan. The first version did that, which is the right job. The chrome around it still looks like the "tasteful terminal" costume if mono is also used for nav, prices, and labels.
- Hunt page copies pwn4g3's hidden-message idea. That is welcome if it stays a side door. It should not become the personality of the home page.
- Inter plus Cormorant italic is exactly the pairing kill-ai-slop calls the evolved default, unless the page is recognizably Jake's portfolio system and the rest of the page is specific to Web Rehab.

### What is actually his

These facts can carry the page if the costume comes off:

- Jake Viefhaus, Florissant, Missouri.
- Phone (636) 448-3574. Email hello@webrehabstl.com.
- Computer science student: Colorado Technical University, transferring toward Webster University. Source: pwnhaus resume.
- The checkup fetches a public homepage and returns findings.
- Posted rates: Mobile fix $249, Speed and SEO $549, Booking capture $895, Rebuild lite $1,295.
- Live work already listed: myhairloss.com, angie-viefhaus.pages.dev, kananenterprises.vercel.app.
- Written guarantees already on `/trust`: fixed quote, client ownership, 30-day warranty.

### Verdict

The branch is functionally further along than the live site in several places, and visually it still reads as a generated theme. PR #13 and #14 built a coherent workshop costume. The unfinished pwn4g3 pass started replacing that costume with a second one: italic accents everywhere, a stat strip, numbered sections, and tracked labels. Neither pass is the floor the anti-slop repos describe. The rework has to keep the working checkup, rates, forms, D1, and email, drop the costume, and let the checkup be the idea that runs the page.
