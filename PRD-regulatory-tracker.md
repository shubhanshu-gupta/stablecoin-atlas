# PRD: Regulatory Tracker

**Product:** stablecoinatlas.app
**Author:** Shubhanshu Gupta
**Date:** July 8, 2026
**Status:** Draft for review
**Route:** `/regulations` (jurisdiction pages at `/regulations/[jurisdiction-slug]`)

---

## Problem Statement

Stablecoin regulation is now the single most-asked question in the industry — GENIUS Act rulemaking hits its statutory deadline this month (July 18, 2026), MiCA's transitional period just ended (July 1, 2026), and HKMA granted its first licenses in April 2026 — yet there is no single, trustworthy, source-linked view of which jurisdictions regulate stablecoins, what each framework requires, and what stage each is at. Compliance officers assemble this manually from law-firm client alerts; fintech PMs guess. The Atlas already answers "is this *coin* regulated?" via entity pages, but cannot answer "what does this *jurisdiction* require?" — the question that completes the compliance-officer persona and makes the platform genuinely broad.

## Goals

1. **Become the bookmarked reference for stablecoin regulation** — ≥25% of tracker visitors return within 30 days (vs. site baseline).
2. **Serve the compliance persona end-to-end** — a compliance officer can answer "what does jurisdiction X require, and what's the status?" with primary-source links, in under 2 minutes.
3. **Win regulatory SEO** — rank page 1 within 90 days for ≥5 target queries ("stablecoin regulation by country", "GENIUS Act vs MiCA", "MAS stablecoin framework requirements", "HKMA stablecoin license", "stablecoin regulatory tracker").
4. **Deepen internal linking** — every tracker jurisdiction cross-links to stablecoin entity pages, corridor playbooks, and Latest items; ≥15% of tracker sessions continue to another section.
5. **Feed the newsletter flywheel** — the weekly regulatory section links into the tracker, and tracker updates generate newsletter content (zero-marginal-cost content reuse).

## Non-Goals

- **Not legal advice** — no interpretation of how a framework applies to a reader's specific business; prominent disclaimer required. (Liability + credibility.)
- **No real-time alerting/notifications in v1** — email alerts on regulatory changes is a P2; the newsletter is the alert channel for now. (Infra cost before demand is proven.)
- **No coverage beyond the Core 7 in v1** — EU, US, SG, HK, UK, UAE, JP only. Brazil, South Korea, Switzerland, etc. are fast-follows once the update workflow is proven. (Research/maintenance cost.)
- **No sub-national US state regimes in v1** — GENIUS Act federal track only; the "substantially similar" state-regime question is noted as context, not tracked per-state. (50-state matrix is a separate product.)
- **No user accounts or saved views.** (Premature.)

## User Stories

**Compliance officer (bank / fintech)**
- As a compliance officer, I want a side-by-side table of jurisdictions' framework status (proposed / passed / enforced) so I can brief my team on where licensing is live.
- As a compliance officer, I want each requirement (reserves, redemption, capital, attestation) linked to its primary source so I can cite it internally without re-verifying.
- As a compliance officer, I want a "last verified" date on every jurisdiction so I know whether the page is current before I rely on it.
- As a compliance officer, I want key upcoming deadlines (e.g., FCA gateway opens Sept 30, 2026) surfaced so I don't miss application windows.

**Fintech PM**
- As a PM evaluating a stablecoin integration, I want to see which frameworks a given coin is aligned with (tracker ↔ entity page cross-links) so I can shortlist coins for my market.
- As a PM, I want a plain-language "what this framework requires" summary so I don't need to read the ordinance.

**Newsletter reader / learner**
- As a reader, I want the weekly's regulatory story to link to the jurisdiction page so I can see the full context and history.
- As a learner, I want a timeline of each jurisdiction's key milestones so I understand how the regime evolved.

## Requirements

### Must-Have (P0)

**1. Tracker index page (`/regulations`)** — comparison table, one row per jurisdiction.
Columns: Jurisdiction, Framework name, Regulator(s), Status badge (Proposed / Passed / In force–transitional / Enforced), Effective date, Licensed issuers count/examples, Last verified.
- [ ] Sortable by status and jurisdiction; Asia-first default ordering (SG, HK, JP, UAE, then EU, UK, US)
- [ ] Status badge colors consistent with existing directory badge system
- [ ] Mobile: table collapses to cards
- [ ] Disclaimer interstitial not required, but persistent "not legal advice" banner at top

**2. Jurisdiction detail pages (`/regulations/[slug]`)** — 7 pages at launch.
Each page: framework summary (plain language, ≤150 words), status + key dates timeline, requirements table (reserves, redemption, capital, attestation/audit, licensing scope), licensed/approved issuers with links to entity pages, primary sources list, related Latest items.
- [ ] Every factual claim has a source link; primary sources (regulator/legislation) visually distinguished from secondary (law firm/press)
- [ ] `last_verified_at` displayed; staleness warning banner (reuse entity-page component) if >90 days
- [ ] Cross-links: jurisdiction → aligned stablecoins (e.g., SG page → XSGD entity page) and back (entity page "Regulatory status" links to jurisdiction page)

**3. Data model** (design for future API per platform roadmap):
```
RegulatoryFramework(
  id, jurisdiction_slug, jurisdiction_name, framework_name,
  regulators[], status ENUM(proposed|passed|in_force_transitional|enforced),
  scope_summary, requirements{reserves, redemption, capital, attestation, licensing},
  milestones[]{date, event, source_url, source_type ENUM(primary|secondary)},
  upcoming_deadlines[]{date, event, source_url},
  licensed_issuers[]{name, entity_page_slug?, license_date, source_url},
  sources[], last_verified_at, next_review_at
)
```
- [ ] Stored as structured data (JSON/DB), not hardcoded page content — same pattern as stablecoin entities

**4. Seed content: Core 7 jurisdictions** — see `seed-data.json` in this folder. All statuses verified as of July 8, 2026.

**5. SEO plumbing** — reuse existing entity-page patterns:
- [ ] Breadcrumbs, canonical URLs, dynamic sitemap entries, per-page meta titles/descriptions
- [ ] JSON-LD (Dataset + BreadcrumbList) on index; Article/FAQ schema on jurisdiction pages

### Nice-to-Have (P1)

- **"Compare frameworks" view** — pick 2–3 jurisdictions, side-by-side requirements (reuse comparison-tool pattern). Target query: "GENIUS Act vs MiCA".
- **Upcoming deadlines strip** on the tracker index (next 90 days across all jurisdictions) — this is the "come back weekly" hook.
- **Change log** per jurisdiction ("What changed" feed) — makes updates visible and shareable.
- **Homepage module** — "Regulatory pulse" card linking to tracker (mirrors Market Snapshot placement).

### Future Considerations (P2)

- Email alerts on status changes (needs subscriber infra beyond Substack).
- Expansion jurisdictions: KR, BR, CH, EU-member-state nuances, US states.
- Regulator entity pages (MAS, HKMA, EBA as first-class entities per original PRD data model).
- Public API endpoint (`/api/regulations`) — the P0 data model must not preclude this.

## Update Workflow (operational requirement)

The tracker's value is trust; trust dies with staleness. Cadence:
- **Weekly (piggyback on newsletter production):** the regulatory story research for each issue doubles as a tracker review — if a covered story changes a jurisdiction's status/milestones, update the record in the same session. Newsletter links to the jurisdiction page.
- **Monthly:** full 7-jurisdiction verification sweep; refresh `last_verified_at` on all records.
- **Trigger-based:** known upcoming deadlines (see seed data) get pre-scheduled review dates via `next_review_at`.

Estimated ongoing cost: ~30 min/week incremental (bundled with newsletter research).

## Success Metrics

**Leading (30 days post-launch)**
- Tracker index + jurisdiction pages ≥15% of site pageviews
- ≥1 external backlink or organic social share from a compliance/legal professional
- Newsletter CTR to tracker links ≥5% of opens

**Lagging (90 days)**
- Page-1 rank on ≥5 target queries (Search Console)
- 30-day return-visitor rate to tracker ≥25%
- Tracker → other section continuation ≥15% of sessions
- Persona test passes: compliance officer finds jurisdiction-level answers on the portal (qualitative — ask 2–3 in-network compliance folks to attempt a real task)

## Open Questions

- **[Shubhanshu/eng]** Where does structured data live today for entity pages (JSON files vs DB)? Tracker should use the same store. *(Blocking — determines Antigravity build shape.)*
- **[Shubhanshu]** Status taxonomy: is "In force – transitional" needed as distinct from "Enforced"? (UK is passed-not-in-force; US is passed-in-rulemaking; recommend the 4-state ENUM above.) *(Non-blocking, resolve at build.)*
- **[Legal/content]** Confirm disclaimer wording for a regulation-specific page vs. site-wide disclaimer. *(Non-blocking.)*
- **[Shubhanshu]** UAE presentation: one page with three sub-regimes (CBUAE / VARA / ADGM) or three rows? Recommend one page, three regime sections — matches how users think ("UAE"). *(Non-blocking.)*

## Timeline Considerations

- **July 18, 2026** — GENIUS Act statutory rulemaking deadline; high news moment. Launching within ~2–3 weeks of it maximizes topical search demand.
- **Sept 30, 2026** — FCA authorization gateway opens; pre-scheduled tracker update + newsletter story.
- **Phasing:** Week 1 — data model + seed data + index page. Week 2 — 7 jurisdiction pages + cross-links + SEO. Week 3 — P1 deadlines strip + homepage module, launch promotion (LinkedIn + newsletter feature).
- **Dependency:** none on other features; reuses entity-page components (badges, staleness banner, breadcrumbs).
