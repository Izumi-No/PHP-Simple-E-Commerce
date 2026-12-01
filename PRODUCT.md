# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

PHP backend API (Symfony components, custom router, PostgreSQL via Phinx migrations). Frontend is separate or not yet built.

## Users

**Primary:** Buyers browsing and purchasing collectable items from independent shops.
**Secondary:** Shop owners (sellers) managing their inventory, tags, and viewing impressions.
Both audiences are served by the same marketplace platform.

## Product Purpose

A two-sided marketplace for collectable items where:
- Users can register/authenticate via password or OpenID Connect (Google, GitHub, etc.)
- Users can own at most one shop to sell collectables
- Shops organize items with custom tags
- Buyers leave impressions (reviews with ratings 1-5 and images) on collectables
- Buyers maintain a Cart and Wishlist (CollectableList with type Cart/Wishlist)
- Success means facilitating discovery, trust (via impressions), and transactions between buyers and sellers

## Positioning

A collectibles-focused marketplace with:
- **Shop-centric model**: Each user owns at most one shop; shops are first-class entities with banners, tags, and collectables
- **Community trust layer**: Impressions (reviews + ratings + images) are core to the collectable experience
- **Multi-provider auth flexibility**: Password + OpenID Connect without coupling User to a specific provider
- **Structured categorization**: Shop-scoped tags for organizing collectables within each shop

## Operating Context

- API-only backend; frontend consumes REST endpoints
- PostgreSQL database with Phinx migrations
- Dockerized deployment (Dockerfile, nginx config)
- Test suite with PHPUnit (unit tests for models, controllers, repositories)
- Domain-driven structure: DTOs, Models, Repositories, Routes, Controllers

## Capabilities and Constraints

**Confirmed functionality:**
- User registration, login, session management (multi-session support)
- Shop creation (one per user), banner, tags management
- Collectable CRUD (name, description, images[], price, tags)
- Tag management per shop (unique names within shop)
- Impressions: create, read (rating 1-5, content, images, one per user per collectable)
- CollectableList: Cart (with quantity) and Wishlist (quantity=1), one of each per user
- CollectableListItems with quantity and variant support

**Terminology (must preserve):**
- Collectable (not Product/Item)
- Shop (not Store/Vendor)
- Impression (not Review)
- Tag (shop-scoped)
- CollectableList (Cart | Wishlist)
- CollectableVariant (variants of a collectable)

**Constraints:**
- Price cannot be negative
- Rating must be 1-5
- One shop per user
- One impression per user per collectable
- Unique tag name per shop
- Unique collectable+tag combination
- Unique list+collectable combination

## Brand Commitments

None explicitly established in codebase. Project name "izumi/backend" from composer.json.

## Evidence on Hand

- Database migrations (`db/migrations/`) defining full schema
- Entity documentation (`docs/entities.md`) with relationships and rules
- DTOs for all domain objects (request/response)
- Repository interfaces with in-memory and Postgres implementations
- Route definitions for all resources
- Unit tests covering models, controllers, repositories

**Absences (must not fabricate):**
- No frontend code or design system
- No branding assets (logo, colors, typography)
- No pricing/commission model documented
- No transaction/payment flow implemented
- No search/filter endpoints yet

## Product Principles

1. **Trust through transparency**: Impressions with ratings, content, and images build buyer confidence in collectables
2. **Seller autonomy within structure**: Shop owners control their tags, collectables, and presentation within a consistent marketplace framework
3. **Auth flexibility without fragmentation**: Multiple identity providers, one User entity, clean separation of auth from domain
4. **Collectables as first-class citizens**: Rich metadata (variants, tags, impressions, lists) makes each collectable discoverable and evaluable
5. **Cart and Wishlist as distinct intents**: Separate list types with different semantics (quantity vs. desire) reflect real shopping behavior

## Accessibility & Inclusion

No product-specific requirements established. As an API backend, accessibility applies to the consuming frontend.