# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript (Vite)

## Users

**Primary:** Collectors buying and selling collectibles (trading cards, figures, comics, memorabilia, etc.).
**Situation:** Looking for specific variants, conditions, and grades; building curated collections; tracking value over time.
**Job:** Discover, evaluate, purchase, and organize collectibles with confidence in authenticity and condition.

**Secondary:** Shop owners/creators who specialize in collectibles and need structured listings with variants, grades, and collection grouping.

## Product Purpose

A collectibles-focused marketplace where structured data (variants, grades, collections, impressions) replaces generic product listings. Collectors can search by precise attributes, track collections, and share impressions; sellers list with collectible-native metadata.

Success means: collectors complete purchases with high confidence; sellers list faster with structured templates; repeat visit rate exceeds generic marketplaces.

## Positioning

The only marketplace where **collectible identity is structured data, not free-text**. Variants, grades, print runs, and collection membership are first-class fields — enabling filtered search, collection completion tracking, and condition-based pricing that generic platforms cannot replicate.

## Operating Context

- **Buyer workflow:** Browse collections → filter by variant/grade/condition → read impressions → purchase → add to personal collection tracker
- **Seller workflow:** Create shop → define tags → list collectibles with variant/grade/collection → manage orders
- **Data model:** Collections → Collectables → Variants (with grade/condition) → Impressions (ratings, photos, notes)
- **Auth:** Session-based cookie auth; shop ownership tied to user identity
- **API:** RESTful JSON API with OpenAPI spec at `/openapi.json`, Swagger UI at `/docs`

## Capabilities and Constraints

**Confirmed backend capabilities:**
- Collections (top-level grouping, e.g., "Pokémon Base Set")
- Collectables (individual items within a collection, e.g., "Charizard Holo")
- Variants (specific printings/grades: "1st Edition PSA 10", "Unlimited PSA 9")
- Collectable Lists (user-curated want lists, have lists, trade lists)
- Impressions (community ratings, photos, written notes on variants)
- Shops (seller storefronts with custom tags)
- Tags (shop-scoped categorization)
- Auth (register, login, session, temp users)

**Constraints:**
- Backend is PHP (custom router, CakePHP database, Phinx migrations)
- No GraphQL — REST only
- Session auth via HttpOnly cookies (CSRF considerations for frontend)
- CORS currently allows all origins (`*`) with credentials
- No real-time (WebSockets) — polling or SWR for updates
- Image storage: URLs only (external CDN or object storage assumed)

**Undecided:**
- Payment integration (Stripe? Mercado Pago? manual?)
- Shipping/fulfillment model
- Search backend (PostgreSQL full-text? Meilisearch? Algolia?)
- Image upload handling (direct to S3? backend proxy?)

## Brand Commitments

**Name:** Not yet decided (project codename: "Izumi Backend")
**Voice:** Precise, collector-native, trustworthy — speaks the language of grades, variants, and print runs
**Assets:** None yet (no logo, no brand guidelines)

## Evidence on Hand

- **Backend API:** Fully implemented with OpenAPI spec (`/openapi.json`)
- **Database schema:** 11 migrations defining all entities
- **Test coverage:** Unit tests for all models, repositories, controllers
- **Documentation:** `backend/docs/entities.md` describes data model
- **No frontend exists** — greenfield build
- **No real content, testimonials, or case studies** — future work must not fabricate

## Product Principles

1. **Structured over generic** — Every field serves a collector's mental model; no "description" catch-all where a variant/grade/print-run field belongs.
2. **Trust through transparency** — Impressions (community photos, grades, notes) are visible, filterable, and attributable.
3. **Collection-first navigation** — Collectors think in sets; the UI reflects set completion, variant galleries, and checklists.
4. **Seller efficiency** — Listing a variant auto-inherits collectable/collection metadata; tags are shop-scoped for niche control.
5. **No dark patterns** — No fake urgency, hidden fees, or algorithmic manipulation of visibility.

## Accessibility & Inclusion

- WCAG 2.1 AA target
- Keyboard-navigable collection grids and variant selectors
- Screen-reader announcements for filter state changes
- Color-blind safe grade/condition badges (not color-only)
- High-contrast mode for low-light collecting environments