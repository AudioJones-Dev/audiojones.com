# CHANGELOG.md — AudioJones.com

Notable repository-level changes. Routine code changes belong in PRs
and commit history, not here. Use this file for:

- Architecture changes (stack, deploy targets).
- Documentation reorganizations.
- Security incidents and rotations (no secret values).
- Decommissions and route removals.

Entries are reverse chronological. Format follows
[Keep a Changelog](https://keepachangelog.com/) loosely.

---

## Unreleased

### Added
- Website leads now hand off to HubSpot through a Neon `lead_outbox`
  (migration 004) with retries and an hourly Vercel Cron as the safety net.
  See DECISIONS 2026-11-09 and 2026-12-28.
- /case-studies leads with the first real client result, Florida Ramp & Lift
  (5+ quote requests a month going unanswered, fixed by a transcribed business
  line that logs every call in the CRM and sends follow-up emails). The three example workflows stay below it, labeled as
  examples. `llms.txt` lists the result.
- /about now has Audio Jones's portrait, background (20+ years in
  entertainment, 20+ years in corporate work), and roles. The fake console in
  its hero is replaced by the photo. The Person JSON-LD lists every job title,
  the portrait, and /about as its URL; `llms.txt` carries the same bio.
- `public/llms.txt` summarizes the business, core pages, ResponseOS (with a
  link to responseos.pro), guides, and frameworks for AI search tools. It
  deliberately lists no prices.
- Generic "Start the Diagnostic" CTAs, `ctaLinks.signalDiagnostic`, and the
  `SignalHero`/`FinalCta` defaults now point to
  `/founder-intelligence/diagnostic`, the single conversion path from #261.
  The free AI Readiness Score stays linked as its own offer.
- The sitemap no longer stamps every URL with the build time as
  `lastModified`; only Sanity posts with a real date carry one.

### Removed
- The /blog index redirects to /insights (307, temporary) while it is a
  placeholder. It is out of the sitemap and the Resources page. Remove the
  redirect in `next.config.ts` once Sanity has posts; /blog/:slug is untouched.
- The $1,997 Revenue Leak Assessment is retired. It overlapped the $1,500
  ResponseOS Readiness & Revenue Leak Assessment on responseos.pro. The
  audiojones.com diagnostic ladder is now the free AI Readiness Score and the
  ReKonr diagnostic. The ROI calculator CTA now goes to
  `/founder-intelligence/diagnostic`. Old `/apply?offer=revenue-leak-assessment`
  links still load the application without a preselected offer.
- `robots.ts` no longer blocks GPTBot, so OpenAI crawlers can read the
  public site like other search and AI crawlers.
- ResponseOS Managed Pilot and ResponseOS Core are no longer sold on this
  site. responseos.pro owns ResponseOS pricing, demo, and intake. `/pricing`
  and `/agents/responseos` now hand off through `responseOsHref()` in
  `src/config/links.ts` (UTM `utm_source=audiojones`,
  `utm_campaign=responseos-handoff`). Both offers left the registry and
  `APPLY_OFFERS`; old `/apply?offer=responseos-…` links still load the form
  without a preselected offer. The Organization JSON-LD names ResponseOS as
  a brand at responseos.pro.
- Newsletter signups now join a MailerLite group, **Website newsletter**,
  created automatically on the first signup, so campaigns can target site
  subscribers without an id to copy into the environment.
  `MAILERLITE_GROUP_ID` still pins an existing group when set.
- MailerLite is live for newsletter signups whenever `MAILERLITE_TOKEN` is
  set (no `NEWSLETTER_PROVIDER` switch needed). All MailerLite calls now go
  through `src/lib/integrations/mailerlite.ts`. Production no longer falls
  back to the mock adapter: a missing token or upstream error is shown as a
  retryable error instead of a "subscribed" screen for a dropped address.
  Whop product tags now map to MailerLite groups (the current API has no
  tags endpoint, so those calls had been failing). The two legacy subscribe
  routes delegate to `/api/newsletter`, so `/api/integrations/mailerlite` no
  longer echoes subscriber records to anonymous callers.
- `scripts/refresh-oews-benchmarks.ts` regenerates the scorecard's labor
  benchmark dataset from a given OEWS release (`--year 2026` or `--latest`,
  with `--dry-run` for a report-only pass), recomputing the admin-occupation
  indexes, rewriting `benchmark-data.ts` and bumping `BENCHMARK_VERSION`.
  SOC codes now live alongside the occupation labels in `occupations.ts`,
  and the pure index math and rendering sit in `labor/oews-refresh.ts` so
  `test/oews-refresh.test.ts` (run in CI) covers them without importing from
  `scripts/`, which the Vercel build never sees.
  Follow-up hardening from CodeRabbit's review: `--year` must be a four-digit
  year and cannot be combined with `--latest`; a Census-region state with no
  usable occupation medians or with missing or zero all-occupations employment
  fails the refresh rather than silently dropping out of its region's weighted
  average (territories outside every region may still lack either); and the
  `BENCHMARK_VERSION` bump is validated before either generated file is written.

### Docs
- The Airtable "AJ Digital Offer Matrix" is now recorded as the commercial
  pricing authority (DECISIONS.md, 2026-11-09), superseding the 2026-09-08
  entry. `docs/strategy/OFFER-CROSSWALK.md` now maps each `offers.ts` record
  to its Airtable offer and lists the six still open. No price or page changed.
- A fourth entry separates the data-lifecycle commitments — 30-day notice, export
  survival through termination for cause or nonpayment, and 30-day retention then
  deletion — from the 12-month term entry, so that accepting a billing commitment
  cannot silently ratify a deletion policy. Raised by Codex on review.
- Three Business Memory commercial decisions drafted into
  [`docs/DECISIONS.md`](./DECISIONS.md) as **proposed, not accepted**: a
  $4,000/month minimum for managed dedicated deployments, a 12-month M5
  commitment billed monthly with a 30-day notice period, and an
  implementation-fee policy establishing that the §BM.2 one-time prices *are*
  the implementation charge and that no generic `setup_fee` field may sit
  beside them. Acceptance is the owner's; nothing propagates before it.
- Each entry carries a **Propagation** block naming what it would change in
  `src/content/offers.ts` and in the matrix, and why neither can happen yet:
  the matrix is in a separate repository, and the registry offers these would
  bind to (`managed-intelligence`, `founder-intelligence-system`) are the ones
  crosswalk entries **C-3** and **C-2** are about — both still open, both
  already annotated in the registry's own comments. C-1 is untouched.

### Changed
- Labor benchmark dataset for the Revenue Leak Scorecard refreshed from the
  seeded May 2023 approximation to BLS OEWS **May 2025** values retrieved on
  2026-09-14. National medians rose 7–13% across the nine priced occupations.
  State and metro indexes are now computed from the priced occupations'
  median ratios rather than all-occupations relativities, which had
  overstated administrative wages in DC (1.35 → 1.24), San Francisco
  (1.38 → 1.28), Houston (1.01 → 0.94) and New York (1.22 → 1.16). Puerto
  Rico, the U.S. Virgin Islands and Guam gained their own indexes (they
  previously fell through to national). `BENCHMARK_VERSION` is
  `2026-09-14-oews-may-2025`; every persisted result records it.

### Changed
- `/roi-calculator` is now the geo-economic **Revenue Leak Scorecard**. The
  existing engine under `src/lib/roi-calculator/` was extended, not forked:
  a ZIP-resolved labor benchmark layer (`geography/`, `labor/`), five pure
  scenario modules (`scenarios/`), an explicit assumption registry
  (`assumptions.ts`), presets (`presets.ts`) and a `scorecard.ts`
  orchestrator that reports labor capacity, revenue leakage, conversion
  opportunity, owner capacity and cost avoidance separately and combines
  them only after overlap controls. Results carry a low/base/high range,
  a data-quality confidence tier with reasons, and benchmark provenance.
  Spec: `docs/specs/revenue-leak-scorecard-v2-geo-economic-engine.md`.
- The lead API now accepts two envelopes. V1 payloads (no
  `calculationVersion`) validate and calculate exactly as before; V2
  payloads send inputs only and receive the server-computed result. Rows
  still land in `roi_calculator_leads` as JSON with `calculationVersion`
  inside `result` — no migration.
- The agency notification for V2 submissions is a concise summary (location,
  hours, layers, range, primary leak, confidence, next action) rather than
  the full field dump; the client email shows the category breakdown, the
  required disclaimer and the Revenue Leak Diagnostic CTA.
- Labor benchmarks ship as a seeded, versioned in-memory dataset
  (`labor/benchmark-data.ts`: BLS OEWS May 2023 national medians with state
  and metro indexes). Refreshing it is a file replacement and a version bump,
  not a runtime fetch, so no benchmark credentials exist anywhere.
- CI runs the three new scorecard suites plus the previously unwired
  `roi-calculator-assumptions` suite.

### Security
- The `/api/cron/*` routes no longer accept a guessable fallback credential
  when `CRON_SECRET` is unset. All of them, the lead outbox included, share
  `rejectUnauthorizedCron` (`src/lib/server/cronAuth.ts`), which refuses every
  request when `CRON_SECRET` is unset and compares the bearer in constant time. The unauthenticated `/api/n8n/execute`
  route and its unused client helper are deleted; n8n runs nowhere today.
- Removed `/api/mcp`, `/api/agents` and `/api/notifications` with their
  backing `src/lib/mcp/whop.ts` and `src/lib/agents/whop-actions.ts`. All
  three accepted unauthenticated `POST`. Each could create Whop member
  notifications with the server's Whop key whenever `WHOP_API_KEY` is set:
  `/api/notifications` directly, `/api/mcp` by proxying to it, and
  `/api/agents` directly. `/api/agents` also posted to `N8N_WEBHOOK_URL`
  when that was set. `/api/mcp` and `/api/agents` answered CORS preflight
  (`OPTIONS`) with `Access-Control-Allow-Origin: *`, so browsers on any site
  could call them too. Nothing in the app called them, and `/api/mcp` was
  not a Model Context Protocol server (no JSON-RPC transport), so
  advertising it to agents was never an option.
- Closed the 11 remaining high-severity advisories in the production
  dependency tree with scoped `overrides` in `pnpm-workspace.yaml`.
  `pnpm audit --audit-level high --prod` goes from 11 high to **0** (3 low and
  8 moderate remain, below the gate threshold). All six packages are
  transitive; none is a declared dependency.

  | Package | Reached via | Advisories | Override |
  | --- | --- | --- | --- |
  | `browserslist` | `next > styled-jsx > @babel/core` | GHSA-c83g-rgw3-j3cx, GHSA-73wf-gq98-2v4g | `browserslist@4: ">=4.28.7 <5"` |
  | `nanoid` | `next > postcss` | GHSA-2v37-7h3g-55p8 | `nanoid@3: ">=3.3.18 <4"` |
  | `brace-expansion` | `next-sanity > sanity > @sanity/cli > @oclif/core > minimatch` | GHSA-3jxr-9vmj-r5cp, GHSA-mh99-v99m-4gvg, GHSA-rgw5-rvv9-x895 | `brace-expansion@5: ">=5.0.9 <6"` |
  | `js-yaml` | `next-sanity > sanity > @sanity/cli > @vercel/frameworks` | GHSA-52cp-r559-cp3m, GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh | `js-yaml@3: ">=3.15.2 <4"` |
  | `undici` | `next-sanity > sanity > @portabletext/sanity-bridge > @sanity/schema > get-it` | GHSA-4cwx-7wf7-3272 | `undici@7: ">=7.29.0 <8"` |
  | `adm-zip` | `next-sanity > sanity > @sanity/cli > @sanity/runtime-cli` | GHSA-xcpc-8h2w-3j85 | `adm-zip: ">=0.6.0 <0.7"` |

  The `undici` line is a **fix to an existing override**, not a new one. It
  read `undici@7: "7.28.0"`, which pins directly into the vulnerable range for
  GHSA-4cwx-7wf7-3272 (`>=7.0.0 <7.29.0`) — the override meant to protect
  undici was what held it back.

  Every range is upper-bounded by major. An open `>=` lets pnpm resolve across
  a major boundary: an unbounded `js-yaml@3: ">=3.15.2"` resolved to 4.1.1,
  landing in the separate 4.x range of the same advisories and still failing
  the audit, and an unbounded `undici@7: ">=7.29.0"` pulled in undici 8.10.2.
  Bounding each range keeps the consumer on the major line it declared.
- `requireAdmin` now compares the `admin-key` / `x-admin-key` header against
  `ADMIN_KEY` with the constant-time `isAdminKey` helper from
  `src/lib/server/adminSession.ts`, replacing a plain `!==` string compare
  that short-circuited on the first differing byte and so leaked the key's
  *prefix* through response timing. This covers the 70 route files under
  `/api/admin/*` that call the helper, plus the portal's `/api/_proxy/admin`
  path. Two limits are deliberate and worth stating plainly:
  - Key **length** is still observable. `timingSafeEqual` throws on
    unequal-length buffers, so `safeEqual` compares lengths first and returns
    early. Closing that means hashing both sides to a fixed width before
    comparing — a separate change, not made here.
  - Five `/api/admin/status-webhooks/*` handlers (`deliveries`, `retry`,
    `stats`, and both `targets` routes) do **not** use `requireAdmin`; they
    compare inline against `process.env.ADMIN_KEY` and retain the prefix-timing
    behaviour described above. They are not fixed by this change.

  No key rotation is required — the stored value is unchanged, only how it is
  checked.

### Security
- Removed the unauthenticated ImageKit upload surface and the `/test-slack`
  page. `GET /api/imagekit-auth` returned signed upload credentials (`token`,
  `expire`, `signature`) to any caller — enough to upload files into the
  ImageKit account — and `GET /api/imagekit-files` listed the upload folder
  with the private key, also without auth. Neither sat under a path
  `middleware.ts` gates, and that gate only checks that a token or key header
  is present, not that it is valid.
  Removed rather than gated: the only admin session that could protect them
  (`aj_admin`, issued by `/api/admin-auth`) has no login UI, so a gated
  `/uploader` would be unusable, and `docs/SECURITY.md` §4.2 says not to
  deepen the legacy admin surface. Nothing depended on them: the homepage
  link to `/uploader` was removed in November 2025, and `/test-slack` could
  not work (it sent no `admin-key`, used a severity the alerts route
  rejects, and that route writes through the Firebase shim).
  Deleted `src/app/api/imagekit-auth/route.ts`,
  `src/app/api/imagekit-files/route.ts`, `src/app/uploader/page.tsx`,
  `src/components/ImageKitUploader.tsx`, `src/components/ImageKitGallery.tsx`
  and `src/app/test-slack/page.tsx`, and dropped `/uploader` from the Javi
  widget's hidden paths. `robots.ts` and `src/lib/site.ts` still list both
  paths, which is harmless for a 404. The `imagekit` package is now unused;
  removing it is a separate lockfile change. No key was rotated, and whether
  the route was abused has not been determined.

### Security
- Upgraded `next` 16.2.6 → 16.3.4 and `sharp` 0.35.0 → 0.35.4, closing 11
  advisories against `next` and 2 against `sharp`. Two of the `next`
  advisories are critical and unauthenticated RCE:
  - **GHSA-2xp9-vwfh-vxw4** — RCE in the Image Optimization API when AVIF is
    used. This one was **directly applicable**: `next.config.ts` enables
    `"image/avif"` in `images.formats`, `next/image` is used in 14 components
    including `Header` and `Footer` (so every page), and `/_next/image` is
    served and cached `immutable` for a year.
  - **GHSA-p293-qw3h-jr36** — RCE on Windows-hosted servers. Production is not
    exposed, since deployment is Vercel/Linux; local Windows dev servers were.
  Also closed by the same bump: middleware/proxy bypass in App Router with
  Turbopack (GHSA-6gpp-xcg3-4w24), two SSRFs (GHSA-89xv-2m56-2m9x in Server
  Actions on custom servers, GHSA-p9j2-gv94-2wf4 in rewrites), and a Server
  Actions DoS (GHSA-m99w-x7hq-7vfj). `sharp` picks up libheif fixes
  (GHSA-g89c-p67h-r497, GHSA-2jg2-4ch7-h545) within its existing `^0.35`
  range. Remaining Dependabot alerts are transitive (`brace-expansion`,
  `js-yaml`, `nanoid`, `postcss`, `undici`, `browserslist`, `adm-zip`, `qs`,
  `dompurify`), none declared directly, and predominantly DoS rather than RCE.

### Security
- The five `/api/admin/status-webhooks/*` handlers (`deliveries`, `retry`,
  `stats`, `targets`, `targets/[id]`) now compare the `admin-key` header
  against `ADMIN_KEY` with the constant-time `isAdminKey` helper. Each carried
  its own local `requireAdminKey` copy using a plain `!==`, so none of them
  went through `src/lib/server/requireAdmin.ts` and none were covered when that
  helper was hardened. They leaked the key prefix through response timing in
  the same way. Responses are unchanged, including the 401 (not 500) these
  routes return when `ADMIN_KEY` is unset — preserved by an explicit guard,
  since passing `undefined` into the helper would otherwise surface as a 500.
  Key *length* remains observable, as it does everywhere `timingSafeEqual` is
  used behind a length pre-check.

### Added
- `src/content/tools/index.ts` — the canonical registry of interactive tools,
  splitting them by kind: a **diagnostic** identifies a problem, a
  **calculator** estimates cost or economic value. `/resources` now renders
  those two sections from this registry rather than a hardcoded link list.
  This closed a real discoverability gap: the hub previously listed the ROI
  calculator beside essays and omitted both diagnostics entirely — the AI
  Readiness Diagnostic appeared only as a theme link, and the fully-built
  Founder Gravity Audit (landing → diagnostic → report) was absent from the
  hub altogether despite being in the sitemap at priority 0.9.
  The `/roi-calculator` tool is registered as "Operational Waste Recovery
  Calculator", matching the destination page rather than the "AI ROI
  Calculator" label used during planning: that page's H1 is positioned
  deliberately against AI-ROI framing, so the card was renamed to the page
  instead of the page to the card. The page is untouched.
- `docs/specs/resources-tools-expansion-prd.md` — the ratified spec for this
  work, covering calculator formulas, routes, lead capture, result storage,
  analytics events, and offer routing. Waves 0–1 are ratified; waves 2–3
  (SEO ROI Calculator, Website Project Estimator) remain gated on the SEO ramp
  curve and on website price bands reconciling with `DECISIONS.md`.

### Changed
- ROI calculator: the automation capture assumption is no longer hidden.
  `calculations.ts` previously multiplied recoverable hours by a bare inline
  `0.42` — an unlabelled constant that set the headline savings figure with
  nothing on the page disclosing it. It is now
  `DEFAULT_AUTOMATION_CAPTURE_RATE`, a visitor-editable input, and both the
  form and the results panel state the nominal rate, the frequency-scaled
  effective rate, and that the outputs are estimates rather than forecasts.
  The field is optional with a schema-level default, so submissions persisted
  before it existed still validate and still calculate identically — asserted
  by `test/roi-calculator-assumptions.test.ts`, which pins the legacy value
  and fails if the input ever becomes decorative. No database migration: the
  `roi_calculator_leads` table stores `input`/`result` as JSON.
- `src/config/nav.ts`: the Resources nav description no longer claims the
  section is "insights, frameworks, blog, workshops, and the ROI calculator" —
  it now names diagnostics and calculators as first-class. Header and Footer
  both read this one constant, so the single edit covers both.
- Introduced `src/content/offers.ts` as the canonical offer registry and made
  `src/content/pricing.ts` a projection of it. No commercial change: the ten
  records mirror the live site verbatim, and the seven pre-existing assertions
  in `test/pricing-offers.test.ts` pass unchanged, which is what makes the
  migration behaviour-preserving rather than merely intended. `/pricing`,
  `/agents/responseos`, `PricingCtaLink`, and `apply-schema` are untouched.
  Fields that depend on the unfinished pricing reconciliation — `family` for
  the seven contested offers, `displayConvention`, offer relationships — are
  left undefined with a comment naming the open question, rather than filled
  with placeholders that would quietly become the decision. Every record
  carries `evidenceStatus: "unratified"`.
- Added `src/lib/offers/public-view.ts`, the only path by which registry
  records reach a machine-readable surface. The projection is an allowlist by
  construction, so a field added to the registry later is withheld until
  someone publishes it deliberately; the asymmetry is that a missing public
  field gets reported, while a leaked internal one is silent and already
  distributed. Enforced by three tests rather than left as an intention — a
  key check on the output, a triage check on the registry input, and a
  serialization scan asserting no internal metadata survives.

### Removed
- Deleted the `agentsProofStrip` export from
  `src/data/audiojones-design.ts`. It held `$214K` "recovered revenue",
  a `+38%` reply-rate lift, a `<9 min` response time, and a testimonial
  attributed only to "Founder, professional services, $1.2M run-rate" —
  no named client, no consent on record. Nothing imported it, so none of
  it was ever published. Annotating it was not enough: dead data holding
  an unattributable endorsement is a trap for whoever wires it up next.
  Git history keeps the content if a consented version ever exists.

### Documentation
- Added `docs/reviews/` holding the redlined corrections to the Offer Map
  plan and the Search Implementation Spec v1.1. Both were authored against
  an earlier reading of the repository and reproduced the same two critical
  defects: a `robots.txt` block that replaces rather than merges — dropping
  13 of the 16 live disallow lines, including `/uploader`, `/env`, and
  `/portal/admin/` — and a Phase 0 gate covering roughly three of the ten
  commercial decisions the Master Pricing Matrix itself lists as blocking
  publication. The redlines also add a proof gate: the plan's own
  qualification rule requires original proof per indexed page, and
  `/case-studies` currently has no named clients and no `[slug]` routes, so
  the seven family hubs cannot all clear it. Claims marked *build-verified*
  were confirmed against generated `robots.txt` and `sitemap.xml` output
  rather than source reading — including that all 32 sitemap URLs share one
  `lastmod` equal to the build timestamp.
- Recorded the rejection of a nine-file QuestionFinder research corpus in
  `data/search-intelligence/raw/rejected/questionfinder-2026-08-31/`. Six of
  the files are one generic home-services FAQ template with the seed string
  substituted in — 102 of 102 questions identical, in identical row order,
  across all six, with volumes jittered 17–27% around a shared base. The
  remaining three are all zero-volume with the seed's qualifiers absent from
  most rows. Substitution produced 84 category-alien questions carrying
  confident volume, such as "does medicare cover ai receptionist" at
  1,175/mo. The operative risk was an inversion: the genuine Miami data
  showed almost nothing while the synthetic Miami data showed strong local
  demand, so an unaudited read made the local wedge look validated. Files
  are retained unmodified with SHA-256 recorded and a `verify-rejection.cjs`
  that reproduces the finding, because the rejection is itself evidence of a
  failure mode worth recognising again. Zero rows from this batch are
  admissible in the Query Opportunity Register.
- Amended §1 of `AUDIOJONES_NICHE_VALIDATION_CORRECTIONS.md` (v1.0 → v1.1)
  after running its own rule 1 against three rows marked SAFE. The
  9.3 hrs/week context-switching figure does not appear in Asana's index
  at all and is now **REMOVE**; the MIT NANDA 95% figure has no openable
  primary URL and is now **BLOCKED** pending one; the 62% missed-calls
  claim keeps SAFE but must now carry its **2016** date, which the
  approved wording omitted. The verification rule now points at the
  citations file and states that a SAFE verdict is not evidence anyone
  checked. No other section changed.

### Changed
- Removed the remaining unsourced performance figures from `/agents`,
  `/agents/responseos`, and `/case-studies`. The shared `proofSignals`
  hero stats published a `+38%` reply-rate lift and a `<9 min` median
  first response as measured outcomes; neither has a source. They now
  describe how the installed system behaves, matching the treatment the
  homepage `ProofStats` section received. `agentsProofStrip` — unused by
  any surface, and holding `$214K` plus an unattributable testimonial —
  is annotated in place as not publishable rather than wired up.
  Recorded in `docs/strategy/CLAIM_VERIFICATION_LOG.md`.

### Fixed
- The validation-summary circuit breaker never worked. It counted runs
  via `workflow_id: context.workflow` — a display name where the Actions
  API wants an ID or filename — so the workflow filter matched nothing
  and every run on the PR was counted. It tripped after roughly two
  pushes and suppressed the summary on essentially every PR. The count
  now lives in the sticky comment, keyed to the commit being summarised,
  because a `workflow_run`-triggered run carries no PR identity of its
  own. Notice text and `docs/ops/AUTOMATED_VALIDATION_REVIEW_LOOP.md`
  §9.11 corrected to match.

### Changed
- Removed the unsourced performance figures from the homepage. The hero's
  ↓37% / ↑28% / ↑42% chip and the `ProofStats` tiles presented numbers
  that were never measured — the doctrine audit had already recorded that
  there is "effectively no hard proof on doctrine terms." The hero now
  carries one third-party claim verified at its primary source, with its
  qualifier and a `<cite>` link; `ProofStats` keeps its before/after
  structure but describes what the system does instead of asserting
  outcomes.

### Documentation
- Added `docs/strategy/CLAIM_VERIFICATION_LOG.md`, the citations file
  required by `AUDIOJONES_NICHE_VALIDATION_CORRECTIONS.md` §1. Records
  primary-source checks and, notably, two claims the corrections table
  marks SAFE that did **not** verify — the 9.3 hrs/week context-switching
  figure is absent from Asana's index, and the MIT NANDA 95% figure has
  no openable primary URL. Both are blocked from publication pending an
  amendment to §1.

### Changed
- Rebuilt `/pricing` around diagnosis, evidence-supported managed
  implementation, Managed Intelligence, and controlled expansion; replaced
  commodity ResponseOS tiers and unsupported performance proof with scoped
  starting prices, evidence guardrails, conservative structured data, tracked
  CTAs, and a price-validation ledger. Audio ratified the commercial testing
  decisions and automatic preview QA on 2026-07-31; merge and production
  publication remain separately gated.

### Tooling
- Added `.github/workflows/validation-summary.yml` (Phase 1 of
  `docs/ops/AUTOMATED_VALIDATION_REVIEW_LOOP.md`): aggregates `CI`,
  `Build & Lint`, and `Smoke Test (Preview)` check results into a
  single sticky PR comment + `validation-summary.json` artifact, and
  classifies the next actor (`codex-fix` / `claude-review` /
  `human-approval` / `none`). Local mirror via `pnpm validate` and
  `pnpm validate:summary`. No new secrets; Phase 2 webhook deferred.

### Changed
- Reordered the homepage narrative to pain → economic cost → diagnosis →
  proof → system → architecture (`src/app/page.tsx`). No section component
  was added, removed, or moved on disk, and the barrel is untouched.
- Repointed the hero's dead `#system-model` link — no such id exists on
  the homepage — to `#process`, and gave that section a scroll offset so
  the anchor clears the fixed header.
- Qualified the hero's category eyebrow as "Founder Intelligence Systems
  for founder-led service businesses" per the entity plan's
  first-mention rule, in both responsive blocks.
- Dropped the ROI section's forward references to ResponseOS, which now
  appears later in the page than the ROI section does.
- Corrected the process headline, which named three steps while
  rendering four.

### Documentation
- Added `docs/strategy/AJ_DIGITAL_S_CURVE_POSITIONING.md`: separates the
  commercial, research, and platform theses, and adds the portfolio
  filter used to decide whether a new product idea compounds. Recorded
  as an ADR in `docs/DECISIONS.md` (2026-08-12). Does not resolve the
  open offer-ladder ratification.
- Promoted `docs/design/DESIGN.md` as the canonical design-system file,
  kept `docs/DESIGN.md` as a redirect stub, and removed the tracked
  lowercase `docs/design.md` duplicate that cannot coexist cleanly on
  Windows.
- Established the canonical `docs/` hierarchy: `PRD.md`, `DESIGN.md`,
  `ROADMAP.md`, `SECURITY.md`, `DEPLOYMENT.md`, `DECISIONS.md`,
  `CHANGELOG.md`.
- Added `AGENTS.md` (root) as the durable contract for any AI coding
  agent operating in this repository, and `CLAUDE.md` (root) as the
  Claude-specific addendum.
- Stubbed superseded docs to single-line redirects without deleting:
  `AUDIOJONES_DESIGN.md`, `docs/design.md`, root `DEPLOYMENT.md`,
  `VERCEL_ENV_SETUP.md`, `docs/VERCEL_ENV_SOP.md`, root `secrets.md`,
  `docs/env.example`, `docs/env/env-template.md`.
- Rewrote `README.md` and `.github/copilot-instructions.md` to reflect
  the actual stack (Cloudflare → Vercel/Next.js → Sanity → NeonDB →
  Resend → n8n; Firebase intentionally excluded).
- Updated `package.json` `description` field to a one-line product
  summary.

---

## 2026-04-29 — Firebase removed from AudioJones.com

### Changed
- Migrated lead persistence to NeonDB
  (`applied_intelligence_leads`).
- Sanity confirmed as the only CMS.
- Resend wired for internal lead notifications; n8n moved to
  optional/best-effort.

### Removed
- Firebase Admin / Firestore / Storage code paths from the marketing
  surface.
- `FIREBASE_*` and `NEXT_PUBLIC_FIREBASE_*` env keys.

### Security
- Added `pnpm check:no-firebase` guardrail to fail CI on
  reintroduction of any Firebase import, package, or env key.

### Notes
Full context: [`docs/DECISIONS.md`](./DECISIONS.md) and
[`docs/architecture/stack-decision.md`](./architecture/stack-decision.md).

---

## How to add an entry

1. Add a section under **Unreleased** while the change is in flight.
2. When a release is cut (or at a logical milestone), promote the
   `Unreleased` section to a dated heading and start a fresh
   `Unreleased`.
3. Keep entries concise — one or two lines per bullet. Link to PRs or
   decision entries for detail.
4. **Never paste secret values** into a security entry, even as
   context. Reference only the rotation steps and affected systems.
