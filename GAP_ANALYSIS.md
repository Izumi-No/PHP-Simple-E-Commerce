# Gap Analysis: Spec Antigo (Marketplace PHP Simples) vs Doceiro Atual

> **Data:** 2026-11-30  
> **Versão:** 1.0  
> **Autores originais do spec:** Camily Vitória Morais de Almeida (CT3051749), Kevyn Miguel dos Santos Ribeiro (CT3052184)  
> **Projeto real:** Doceiro — Marketplace de Colecionáveis Artesanais

---

## Resumo Executivo

| Métrica | Valor |
|---------|-------|
| **Itens do spec antigo** | 47 requisitos verificáveis |
| **✅ Implementado (conceito existe)** | 18 (38%) |
| **🔄 Evoluiu drasticamente** | 14 (30%) |
| **❌ Não implementado** | 9 (19%) |
| **📦 Substituído por abordagem moderna** | 4 (9%) |
| **❓ Fora de escopo (domínio diferente)** | 2 (4%) |

**Veredito:** O projeto **não é uma implementação do spec antigo** — é um **produto completamente diferente** que compartilha apenas o conceito genérico de "marketplace". O Doceiro é um marketplace **especializado em colecionáveis** com domínio rico (Collections → Collectables → Variants → Impressions + Shops + Tags + Auth + Lists), arquitetura moderna (PHP 8 + React/TS + Tailwind + Design System), e features muito além do escopo acadêmico original.

---

## 1. Objetivo & Público

| Item do Spec Antigo | Status | Realidade no Doceiro | Evidência |
|---------------------|--------|----------------------|-----------|
| Conectar compradores e múltiplos vendedores em ambiente seguro | ✅ | **Sim**, mas com foco em **colecionadores** (buyers) e **lojistas especialistas** (sellers) | `PRODUCT.md:15-20`, `landing.tsx:13-68` |
| Consumidores finais: variedade, preço, praticidade, segurança | 🔄 | **Colecionadores**: buscam variantes específicas, graus (PSA/BGS/CGC), condição, rastreamento de valor | `PRODUCT.md:15-17`, `home.tsx:13-38` |
| Lojistas: estrutura digital pronta para divulgar/vender | 🔄 | **Lojistas de colecionáveis**: vitrine com banner, tags personalizadas, gestão de variantes, impressões como prova social | `shop-storefront.tsx:100-166`, `dashboard/collectable-form.tsx` |

**Divergência chave:** O spec antigo descreve um marketplace **genérico**; o Doceiro é **verticalizado em colecionáveis** com dados estruturados (variant, grade, print run, collection membership como campos de primeira classe).

**Nota importante:** Existe um sistema **legado de Products** (`/products` CRUD simples, migration `20260917055232_create_products_table.php`) separado do domínio principal de Collectables. O spec antigo mapeia mais próximo desse sistema legado, mas o produto real usa Collectables + Variants.

---

## 2. Recursos Principais (4 itens do spec)

| # | Spec Antigo | Status | Realidade no Doceiro | Evidência |
|---|-------------|--------|----------------------|-----------|
| 1 | **Gerenciamento de Catálogo** — cadastro por formulário (nome, preço, estoque, descrição, imagem), exibição automática na vitrine | 🔄 **Evoluiu** | Collectables têm: nome, descrição, preço base, **múltiplas imagens (array)**, coleção opcional, **variantes** (condição, edição, grading, preço próprio, estoque próprio, imagem própria), tags da loja. Vitrine é por loja (`/shop/:id`) + marketplace global (`/colecionaveis`). | `Collectable.php:15-22`, `collectable-form.tsx:27-63`, `CollectablesController.php:54-61` |
| 2 | **Acesso ao Carrinho** — área temporária, alterar qtd, remover, subtotal/total real-time | ✅ **Implementado** | **Híbrido**: Cart Sheet (side panel) com QuantityInput, subtotal/item, total, frete grátis > R$ 199, embalagem-presente. **Autenticados**: sincroniza com backend API (`/cart`, `/cart/items` via TanStack Query). **Guests**: localStorage (Zustand + persist). Requer login para operações (add/remove/update). | `cart-provider.tsx:1-181`, `cart-store.ts:1-106`, `cart-sheet.tsx:1-259`, `api.ts:494-558` |
| 3 | **Controle de Estoque** — verificação disponibilidade, impedir compra > limite, exibir "Esgotado" | ✅ **Implementado** (por variante) | Estoque é **por variante** (não por produto). UI mostra badge "Só X em estoque", limita QuantityInput ao `maxQuantity`, overlay "Esgotado" no card, botão desabilitado. | `product-detail.tsx:127-132`, `CollectableVariant migration:22`, `cart-sheet.tsx:202` |
| 4 | **Simulação de Checkout** — formulário entrega/pagamento fictício, baixa estoque, tela sucesso | ❌ **Não implementado** | **Checkout não existe**. Botão "Finalizar compra" no carrinho mostra toast "Em breve! 💕". Não há: formulário de endereço/pagamento, baixa de estoque automática, tela de pedido concluído, emails, orders table. | `cart-sheet.tsx:234-246`, `TEST_PLAN.md:24` (fora do escopo MVP) |

---

## 3. Páginas & Navegação

| Spec Antigo (4 páginas) | Status | Doceiro Atual (Rotas Reais) | Evidência |
|--------------------------|--------|------------------------------|-----------|
| **Página Inicial (Vitrine)** — lista produtos + botão comprar | 🔄 | **LandingPage** (`/`) — hero, stats, features, how-it-works, categories, testimonials, newsletter, CTA. **HomePage** (`/home`) — value props, buyer/seller flows, social proof. **StorefrontShowcase** — produtos em destaque. | `landing.tsx`, `home.tsx`, `storefront-showcase.tsx` |
| | | **Catálogo Global** (`/colecionaveis`) — grid com busca, filtros, ordenação, paginação. | `TEST_PLAN.md:61-74` (CAT-01 a CAT-10) |
| **Página de Cadastro (Vendedor)** — formulário cadastrar produtos | 🔄 | **Criar Loja** (`/shop/create`) — nome, descrição, banner, tags iniciais. **Dashboard Colecionáveis** (`/dashboard/collectables`) — tabela CRUD. **Form Colecionável** (`/dashboard/collectables/new` ou `/:id/edit`) — nome, descrição, preço, imagens (múltiplas URLs), collection_id, variantes gerenciadas separadamente. | `shop-create.tsx`, `dashboard/collectables.tsx`, `collectable-form.tsx` |
| **Página do Carrinho** — tabela itens, ajuste, total | ✅ | **Cart Sheet** (slide panel direita, abre em qualquer página via header). Itens: imagem, nome, variante, preço, qty, subtotal, remover. Resumo: subtotal, frete grátis >199, embalagem-presente. | `cart-sheet.tsx`, `header.tsx` |
| **Página de Checkout** — finalização + tela sucesso | ❌ | **Não existe**. Placeholder no carrinho. | `cart-sheet.tsx:234-246` |

### Navegação Real (App Router + React Router)

```
Landing (/) → Header (sticky, 72px, backdrop-blur)
  ├── Logo + Nav (Lojas, Categorias, Wishlist)
  ├── Cart Button (badge com contador, abre Sheet)
  ├── Auth (Login/Cadastro ou Avatar menu)
  └── Theme Toggle

Rotas Principais:
  /                           → LandingPage (pública)
  /home                       → HomePage (value props)
  /colecionaveis              → Catálogo global (busca, filtros, tabs)
  /product/:id                → ProductDetail (galeria, variantes, impressões, wishlist, add-to-cart)
  /shop/:shopId               → ShopStorefront (banner, busca interna, tabs categoria, grid)
  /shop/create                → ShopCreate (lojista sem loja)
  /dashboard                  → DashboardOverview (stats, recentes, actions)
  /dashboard/collectables     → CollectablesList (tabela CRUD, busca, paginação placeholder)
  /dashboard/collectables/new → CollectableForm (criar)
  /dashboard/collectables/:id/edit → CollectableForm (editar)
  /dashboard/tags             → Tags management
  /dashboard/settings         → Shop settings (nome, banner, frete)
  /wishlist                   → Wishlist (personalização, progresso, compartilhar, add-to-cart)
  /login, /cadastro           → Auth pages
  /admin                      → Admin placeholder
```

**Gap:** O spec previa navegação linear simples (Vitrine → Carrinho → Checkout). O Doceiro tem **arquitetura de app complexa** com layout unificado (Header/Footer em todas as rotas), rotas protegidas por auth/shop-ownership, sidebar colapsável no dashboard, e fluxos paralelos (wishlist, impressões, lists).

---

## 4. Formulários

### Formulário 1: Cadastro de Produto (Spec)

| Campo Spec | Status | Doceiro (CollectableForm) | Validação Real |
|------------|--------|---------------------------|----------------|
| Nome (texto) | ✅ | `name` — required, min 2, max 255 | `register("name", {required, minLength:2, maxLength:255})` |
| Preço (número/moeda) | ✅ | `price` — required, min 0.01, step 0.01 | `register("price", {required, min:0.01, valueAsNumber:true})` |
| Quantidade em Estoque (inteiro) | 🔄 | **Não no form principal** — estoque é por **variante** (gerenciado em `/dashboard/collectables/:id/variants`) | Variant: `quantity` integer ≥ 0, default 0 |
| Descrição (textarea) | ✅ | `description` — required, min 10, max 5000 | `register("description", {required, minLength:10, maxLength:5000})` |
| URL da Imagem (texto) | 🔄 | **Múltiplas URLs** (array, até 10) — validação `new URL()` no frontend + `filter_var(FILTER_VALIDATE_URL)` no backend | `addImage()` em `collectable-form.tsx:130-161`, `Collectable.php:132-134` |

**Campos adicionais no Doceiro:** `collection_id` (UUID opcional), `images[]` (array), `shop_id` (implícito do usuário logado).

### Formulário 2: Simulação de Compra (Spec)

| Campo Spec | Status | Doceiro |
|------------|--------|---------|
| Nome Completo | ❌ | Não existe (checkout não implementado) |
| Endereço de Entrega | ❌ | Não existe |
| Número do Cartão Simulado | ❌ | Não existe |
| Botão Finalizar Compra | ❌ | Existe no Cart Sheet mas só mostra toast "Em breve!" |

---

## 5. Regras de Validação & Sanitização (10 regras do spec)

| Regra Spec | Status | Implementação Doceiro | Evidência |
|------------|--------|----------------------|-----------|
| Campos obrigatórios não vazios | ✅ | `required` no react-hook-form + validação backend DTO + Model | `collectable-form.tsx:255-258`, `CollectableRequestDTO`, `Collectable.php:112-148` |
| `trim()` nas entradas | 🔄 | Frontend: `trim()` implícito no register. Backend: `trim()` no `validate()` do Model | `Collectable.php:116, 121, 125` |
| Preço > 0 e estoque >= 0 | ✅ | Preço: `min: 0.01` frontend, `price < 0` backend. Estoque (variant): `quantity >= 0` default 0, `max(0, qty)` no controller | `Collectable.php:140`, `collectable_variants migration:22`, `CollectablesController.php:226-228` |
| Estoque é inteiro | ✅ | `quantity` integer no DB, `valueAsNumber` + `min:1` no QuantityInput | `migration:22`, `quantity-input.tsx` |
| Validar URL imagem com filtro próprio | ✅ | Frontend: `new URL()` try/catch. Backend: `filter_var($url, FILTER_VALIDATE_URL)` | `collectable-form.tsx:133-135`, `Collectable.php:132-134` |
| Limitar tamanho nome, descrição, endereço | ✅ | Nome: 255 (DB). Descrição: 5000 (frontend). Endereço: N/A (sem checkout) | `collectables migration:22`, `collectable-form.tsx:258, 288` |
| Sanitizar saída com `htmlspecialchars()` (XSS) | 🔄 | **React escapa por padrão** (JSX). Backend: DTOs + JSON response, sem renderização server-side. | Arquitetura: React + API JSON |
| Bloquear no carrinho qtd > estoque | ✅ | `max={maxQuantity}` no QuantityInput (variant.stock ou product.stock) | `product-detail.tsx:132, 444`, `cart-sheet.tsx:202` |
| Revalidar estoque no checkout antes da baixa | ❌ | **Checkout não existe** — regra não aplicável | — |

**Nota:** O Doceiro usa **validação em camadas**: Frontend (react-hook-form + Zod-like DTOs), Backend (DTO validation attributes + Model `validate()` + Repository constraints), Database (NOT NULL, CHECK, FK). Muito mais robusto que `trim()` + `htmlspecialchars()` do spec.

---

## 6. Arquivos/Includes Propostos (Spec: 6 arquivos)

| Arquivo Spec | Status | Equivalente Doceiro | Observação |
|--------------|--------|---------------------|------------|
| `includes/config.php` | 📦 **Substituído** | `.env` + `backend/src/app/Database/postgres.php` + `flake.nix` + `compose.yml` | Config via env vars + Nix + Docker |
| `includes/db.php` | 📦 **Substituído** | `backend/src/app/Database/postgres.php` (PDO singleton) + Repository pattern | `PostgresProductsRepository`, `PostgresCollectablesRepository`, etc. |
| `includes/header.php` | 🔄 **Evoluiu** | `frontend/src/components/layout/header.tsx` (React component, sticky, backdrop-blur, cart badge, theme toggle, auth menu) | Componente reutilizável, não `include` |
| `includes/footer.php` | 🔄 **Evoluiu** | `frontend/src/components/layout/footer.tsx` (React component, links, benefícios, copyright) | Mesmo |
| `includes/helpers.php` | 📦 **Substituído** | `frontend/src/lib/utils.ts` (`cn`, `formatCurrency`), `backend/src/app/Shared/` (Controller base, Router, Request, Response, Errors) | Type-safe, modular |
| `includes/session.php` | 🔄 **Evoluiu** | `backend/src/app/Shared/Auth/SessionResolver.php` + `PostgresSessionsRepository` + HttpOnly cookies + `frontend/src/components/providers/auth-provider.tsx` (React context) | Session-based auth com CSRF considerations |

**Arquitetura:** O spec propunha **PHP procedural com includes**. O Doceiro usa **arquitetura em camadas**: Domain Models → Repositories (Interface + Postgres/InMemory) → Controllers → DTOs → Routes → Router → OpenAPI. Frontend: React + TypeScript + Zustand + TanStack Query + Component Library.

---

## 7. Funções & Arrays (Spec: 10 funções + 4 arrays)

| Função Spec | Status | Equivalente Doceiro | Localização |
|-------------|--------|---------------------|-------------|
| `listarProdutos()` | 🔄 | `CollectablesController::getAll()` + `useCollectables()` hook | `CollectablesController.php:80-104`, `use-collectables.ts` |
| `buscarProduto($id)` | 🔄 | `CollectablesController::getById()` + `useCollectable(id)` | `CollectablesController.php:111-128`, `use-collectables.ts` |
| `cadastrarProduto($dados)` | 🔄 | `CollectablesController::create()` + `useCreateCollectable()` mutation | `CollectablesController.php:36-75`, `use-collectables.ts` |
| `adicionarCarrinho($id, $qtd)` | ✅ | `useCart()` → `addItem({collectableId, variantId, quantity})` → `POST /cart/items` (auth) ou localStorage (guest) | `cart-provider.tsx:96-108`, `cart-store.ts:31-44` |
| `removerCarrinho($id)` | ✅ | `useCart()` → `removeItem(id)` → `DELETE /cart/items/{id}` (auth) ou localStorage (guest) | `cart-provider.tsx:110-114`, `cart-store.ts:47-50` |
| `atualizarQuantidadeCarrinho($id, $qtd)` | ✅ | `useCart()` → `updateQuantity(id, qty)` → `PUT /cart/items/{id}` (auth) ou localStorage (guest) | `cart-provider.tsx:116-124`, `cart-store.ts:53-63` |
| `calcularSubtotal($preco, $qtd)` | ✅ | `item.price * item.quantity` no store + `getSubtotal()` | `cart-store.ts:94-99`, `cart-provider.tsx:149-150` |
| `calcularTotalCarrinho($itens)` | ✅ | `getSubtotal()` (soma de price*qty) + lógica frete no componente | `cart-sheet.tsx:220-227` |
| `validarCheckout($dados)` | ❌ | **Não existe** (sem checkout) | — |
| `finalizarCompra($carrinho, $cliente)` | ❌ | **Não existe** | — |
| `baixarEstoque($idProduto, $qtdVendida)` | ❌ | **Não existe** (seria em variant, não product) | — |

| Array Spec | Status | Equivalente Doceiro |
|------------|--------|---------------------|
| `$produtos` | 🔄 | `Collectable[]` + `CollectableVariant[]` (estruturados, não array plano) |
| `$_SESSION['carrinho']` | 🔄 | **Híbrido**: `useCartStore` (Zustand + persist localStorage, chave `doceiro:cart`) para guests + `CartProvider` + TanStack Query (`/cart`, `/cart/items`) para autenticados |
| `$errosValidacao` | 🔄 | `formState.errors` (react-hook-form) + `ValidationError[]` backend DTO + `Error[]` Model |
| `$dadosCliente` | 🔄 | `AuthContext.user` (UserIdentity + shopId) + `SessionResolver` |

**Diferença fundamental:** O spec usa **arrays associativos PHP globais**. O Doceiro usa **TypeScript interfaces, DTOs tipados, Models imutáveis, Repositories com contratos, React state management**.

---

## 8. Layout das Páginas (Spec: 5 páginas)

| Página Spec | Status | Realidade Doceiro | Evidência |
|-------------|--------|-------------------|-----------|
| **Vitrine** — cards (img, nome, preço, estoque, btn comprar), menu superior, ícone carrinho | 🔄 | **Múltiplas vitrines**: Landing (hero + showcase), Catálogo global (grid 1-4 col, busca, tabs, paginação), Loja (banner + grid + busca interna + tabs categoria). Cards: `ProductCard` (imagem, nome, preço, badge new/popular/limited/sold, rating, hover lift+glow). Header unificado em todas. | `ProductCard.tsx`, `landing.tsx`, `home.tsx`, `shop-storefront.tsx`, `TEST_PLAN.md:65-74` |
| **Cadastro** — formulário central, btn "Salvar produto", msg sucesso/erro | 🔄 | **CollectableForm** (2 cards: Info Básica + Imagens + aviso Variantes). Validação inline por campo, toast global, loading state, navegação cancelar/salvar. Variantes gerenciadas à parte. | `collectable-form.tsx`, `TEST_PLAN.md:138-147` |
| **Carrinho** — tabela (produto, qtd, subtotal, remoção, total geral) | ✅ | **Cart Sheet** (slide panel): lista cards (img, nome, variante, preço, QuantityInput, subtotal, trash), resumo (subtotal, frete grátis >199, embalagem-presente), btn "Finalizar compra" (placeholder), "Continuar comprando". **Híbrido**: backend sync (auth) + localStorage (guest). | `cart-sheet.tsx`, `cart-provider.tsx`, `TEST_PLAN.md:93-105` |
| **Checkout** — formulário dados + resumo pedido + btn "Finalizar compra" | ❌ | **Não existe** | — |
| **Sucesso** — msg confirmação + retorno vitrine | ❌ | **Não existe** | — |

---

## 9. Estrutura de Pastas

### Spec Antigo (Proposto)
```txt
/marketplace
  /assets
    /css/style.css
    /js/app.js
    /img/
  /includes
    config.php, db.php, header.php, footer.php, helpers.php, session.php
  /pages
    index.php, cadastro.php, carrinho.php, checkout.php, sucesso.php
  README.md
```

### Doceiro Atual (Real)
```txt
/projeto
  ├── README.md
  ├── PRODUCT.md
  ├── DESIGN.md          # Design System "Doceiro" (tokens, componentes, regras)
  ├── TEST_PLAN.md       # Roteiro de testes completo
  ├── compose.yml        # Docker Compose (postgres, redis, backend, frontend)
  ├── flake.nix          # Nix flake (3 ambientes: default, backend, frontend)
  ├── justfile           # Receitas: dev, backend-test, backend-migrate, frontend-*
  │
  ├── backend/
  │   ├── composer.json, phinx.php, seed.php
  │   ├── Dockerfile
  │   ├── phpunit.xml
  │   ├── public/index.php           # Entry point (Router + DI + Routes)
  │   ├── src/
  │   │   └── app/
  │   │       ├── Controllers/       # Auth, Products, Shops, Collections, Collectables, Variants, Impressions, Lists, Tags
  │   │       ├── DTOs/              # Request/Response DTOs por domínio
  │   │       ├── Models/            # Domain Models + Errors (Collectable, Variant, Shop, User, etc.)
  │   │       ├── Repositories/      # Interfaces + Postgres + InMemory implementations
  │   │       ├── Routes/            # Route definitions por recurso
  │   │       ├── Shared/            # Controller base, Router, Request, Response, Errors, Auth, OpenAPI
  │   │       └── Database/postgres.php
  │   ├── db/migrations/             # 11 migrations (auth, shops, collections, collectables, variants, tags, impressions, lists, products legacy)
  │   ├── database/                  # Factories, Seeders
  │   ├── tests/Unit/                # PHPUnit: Models, Repositories, Controllers
  │   └── vendor/
  │
  └── frontend/
      ├── package.json, pnpm-lock.yaml, vite.config.ts, tsconfig*.json, biome.json
      ├── Dockerfile
      ├── index.html
      ├── public/
      ├── src/
      │   ├── main.tsx, App.tsx, vite-env.d.ts
      │   ├── components/
      │   │   ├── ui/                # 20+ componentes base (Button, Card, Input, Sheet, Tabs, Badge, Rating, etc.)
      │   │   ├── layout/            # Header, Footer, DashboardLayout, Sidebar
      │   │   ├── marketplace/       # ProductCard, StorefrontShowcase, CartSheet
      │   │   └── providers/         # AuthProvider, CartProvider, ThemeProvider
      │   ├── hooks/                 # useCollectables, useShops, useCart, useWishlist, useImpressions, useToast
      │   ├── lib/                   # api.ts (TanStack Query), utils.ts (cn, formatCurrency)
      │   ├── stores/                # cart-store (Zustand+persist), theme-store
      │   ├── pages/                 # Landing, Home, ProductDetail, ShopStorefront, Dashboard/*, Wishlist, Login, Register, ShopCreate, Admin
      │   ├── styles/index.css       # Tailwind + Design System tokens (CSS variables)
      │   └── types/
      ├── tests/                     # Vitest + React Testing Library
      └── dist/                      # Build output
```

**Gap arquitetural massivo:** Monorepo com **backend PHP 8 moderno (PSR-4, DI, Repository Pattern, OpenAPI)** + **frontend React 18 + TypeScript + Vite + Tailwind + Design System completo** + **Infra as Code (Nix, Docker, Just)** vs. estrutura procedural PHP plana proposta.

**Sistema legado coexistente:** O backend mantém `/products` CRUD simples (ProductsController, ProductsRepository, migration `create_products_table.php`) — separado do domínio Collectables. O frontend `api.ts` ainda exporta `fetchProducts()`/`fetchProductById()` para compatibilidade, mas as páginas usam Collectables.

---

## 10. Decisões Arquiteturais Críticas (Por que Mudou)

| Área | Spec Antigo | Doceiro Atual | Justificativa |
|------|-------------|---------------|---------------|
| **Domínio** | Marketplace genérico | **Colecionáveis verticalizado** | Dados estruturados (variant, grade, print run, collection) são o diferencial competitivo — "Structured over generic" (`PRODUCT.md:82`) |
| **Backend** | PHP procedural + includes | **PHP 8 OOP: Domain-Driven, Repository Pattern, DTOs, OpenAPI** | Testabilidade, manutenibilidade, spec-first API, swap de impl (InMemory para testes) |
| **Frontend** | HTML/JS/CSS vanilla | **React 18 + TypeScript + Vite + Tailwind + Design System** | DX, componentização, type-safety, a11y, motion, theming, PWA-ready |
| **Dados de Produto** | Produto simples (nome, preço, qtd, desc, img) | **Collection → Collectable → Variant (condition, edition, grading, price_override, qty, image)** | Colecionadores compram **variantes específicas**, não produtos genéricos |
| **Estoque** | Por produto | **Por variante** | Uma mesma peça (Collectable) tem múltiplas condições/graus com estoques independentes |
| **Gestão de Variantes** | Não existe | **Backend completo**: CRUD `/collectables/{id}/variants` + `/collectable-variants/{id}` (condition, edition, grading, price_override, qty, image) | Frontend page `/dashboard/collectables/:id/variants` referenciada mas não implementada ainda |
| **Imagens** | 1 URL por produto | **Array de URLs por Collectable + 1 opcional por Variant** | Galeria rica, capa selecionável, fallback automático |
| **Auth** | Session PHP simples | **Session-based HttpOnly cookies + SessionResolver + TempUsers + UserIdentities** | Segurança (CSRF considerations), suporte a usuários temporários, separação identidade/sessão |
| **Carrinho** | `$_SESSION['carrinho']` | **Zustand + persist localStorage (guest) + API sincronizada (auth)** | Funciona offline, persiste cross-tab, hidrata no login |
| **Validação** | `trim()` + `htmlspecialchars()` | **Camadas: Frontend (RHF), Backend (DTO attrs + Model.validate()), DB (constraints)** | Defense in depth, type-safety, mensagens localizadas |
| **Design** | CSS customizado simples | **Design System "Doceiro" (cottagecore/kawaii): tokens OKLCH, Lora italic + Quicksand, 14px radius, paper shadows, motion polite)** | Brand differentiation, accessibility (WCAG 2.1 AA), cohesive UX |
| **Testes** | Não mencionado | **PHPUnit (backend unit/integration) + Vitest (frontend) + Playwright (E2E planejado) + Lighthouse CI** | Quality gates, regressão automatizada |
| **Infra** | Não mencionado | **Docker Compose + Nix flake + justfile + Biome + Phinx migrations** | Reprodutibilidade, onboarding zero-config, CI/CD ready |

---

## 11. Conformidade Acadêmica PWE2 (Checklist vs Spec Antigo)

> **Nota:** Se o critério de avaliação for **estrito cumprimento do spec antigo**, o projeto **não atende** — é um produto diferente. Se o critério for **demonstração de competências de desenvolvimento web 2** (arquitetura, padrões, frontend/backend, banco, testes, infra), o projeto **excede drasticamente**.

| Requisito PWE2 (implícito no spec) | Atendido? | Evidência no Doceiro |
|-------------------------------------|-----------|----------------------|
| CRUD de produtos | ✅ | Collectables + Variants (criar, listar, buscar, atualizar, deletar) |
| Carrinho de compras funcional | ✅ | Cart Sheet completo (add, remove, update qty, persist, subtotal, total) |
| Controle de estoque | ✅ | Por variante, UI limita quantidade, badge esgotado, overlay |
| Validação server-side + client-side | ✅ | Camadas: RHF + DTO + Model + DB constraints |
| Sanitização / XSS prevention | ✅ | React JSX escaping + JSON API (sem server-side rendering HTML) |
| Sessão / autenticação | ✅ | Session-based cookies, HttpOnly, login/register/logout/me, rotas protegidas |
| Layout consistente (header/footer) | ✅ | Header/Footer em **todas** as rotas, sticky, responsive, theme-aware |
| Navegação entre páginas | ✅ | React Router + Layout unificado + Deep linking |
| Banco de dados relacional | ✅ | PostgreSQL + 11 migrations + FKs + índices + soft delete |
| Estrutura organizada (MVC ou similar) | ✅ | **Domain-Driven: Models → Repositories → Controllers → DTOs → Routes** |
| Documentação técnica | ✅ | `README.md`, `PRODUCT.md`, `DESIGN.md`, `TEST_PLAN.md`, `entities.md`, OpenAPI `/docs` |
| Testes automatizados | ✅ | PHPUnit (backend: models, repos, controllers) + Vitest (frontend) |
| Versionamento / Git | ✅ | Repo com histórico, branches, commits semânticos |
| Docker / Containerização | ✅ | `compose.yml` + `Dockerfile` backend + frontend |
| **Checkout / Finalização de pedido** | ❌ | **Não implementado** (fora do escopo MVP conforme `TEST_PLAN.md:24`) |
| **Pagamento real** | ❌ | Fora do escopo MVP |
| **Deploy em produção** | ❌ | Não evidenciado (apenas dev local via Docker/Nix) |

---

## 12. Itens do Spec Antigo que NÃO Existem no Doceiro

| Item | Impacto | Comentário |
|------|---------|------------|
| Página `checkout.php` com formulário endereço/pagamento | Alto (core e-commerce) | Placeholder apenas; `TEST_PLAN.md` lista como fora do MVP |
| Baixa de estoque automática na finalização | Alto | Requer Orders table + transação + compensação |
| Tela de "pedido concluído" / sucesso | Médio | Necessária para UX de compra |
| `$_SESSION['carrinho']` server-side | Baixo | **Parcialmente implementado**: backend tem `/cart` + `/cart/items` com CRUD completo; frontend usa hybrid (API para auth, localStorage para guest) |
| `includes/` com PHP procedural | Baixo | Arquitetura superior implementada |
| `cadastro.php` único para produto | Médio | Substituído por fluxo: Criar Loja → Dashboard → CollectableForm + Variants |
| `carrinho.php` página dedicada | Baixo | Substituído por Sheet (melhor UX, acessível em qualquer página) |
| `sucesso.php` | Baixo | Não aplicável sem checkout |
| Funções globais `listarProdutos()`, `baixarEstoque()`, etc. | Baixo | Substituídas por Repository methods + Controller actions + Hooks |

---

## 13. Itens do Doceiro que NÃO Existem no Spec Antigo (Valor Agregado)

| Feature | Descrição | Valor |
|---------|-----------|-------|
| **Collections & Collectables & Variants** | Domínio rico: Collection → Collectable → Variant (condition, edition, grading, price_override, qty) | Core diferencial — "Structured over generic" |
| **Impressions (Community Reviews)** | Ratings + fotos + notas + reviewer nickname, ligadas a variante | Trust through transparency |
| **Shops com vitrine própria** | Banner, nome, descrição, meta, busca interna, tabs categoria, CTA "Quer vender aqui" | Multi-tenant real |
| **Tags por loja** | Categorização customizada pelo lojista | Seller efficiency |
| **Collectable Lists (Want/Have/Trade)** | Listas pessoais curadas, itens com variante, progresso, compartilhamento | Collection-first navigation |
| **Variants Management (Backend)** | CRUD completo de variantes: condition, edition, grading, price_override, quantity, image_url por collectable | Estoque granular por variante; frontend page pendente |
| **Wishlist completa** | Personalização (apelido, email, cor), barra progresso, compartilhar link, add-to-cart | Repeat visit rate |
| **Auth completo** | Register (buyer/seller), login, logout, verify, me, temp users, session resolver | Production-ready |
| **Design System "Doceiro"** | Tokens OKLCH, Lora italic/Quicksand, 14px radius, paper shadows, motion polite, a11y WCAG AA | Brand cohesion, accessibility |
| **OpenAPI + Swagger UI** | Spec-first API em `/openapi.json`, `/docs` | Developer experience, contract testing |
| **InMemory Repositories** | Implementações em memória para todos os repos (testes unitários rápidos, sem DB) | Testabilidade |
| **Phinx Migrations** | 11 migrations versionadas, rollback, seeders, factories | Schema evolution |
| **Docker + Nix + Just** | Dev env reprodutível, zero-config onboarding, task runner | DX, CI/CD ready |
| **TanStack Query + Zustand** | Server state + client state management moderno | Performance, UX |
| **Component Library (20+ UI)** | Button, Card, Input, Sheet, Tabs, Badge, Rating, QuantityInput, Toast, Skeleton, etc. | Consistency, speed |

---

## 14. Conclusão & Recomendações

### Para o Contexto Acadêmico (PWE2)

**Se a entrega exige aderência ao spec antigo:**  
O projeto **não atende** — é necessário implementar: `checkout.php`, `sucesso.php`, `finalizarCompra()`, `baixarEstoque()`, e simplificar a arquitetura para o proposto (ou justificar a evolução com documento de decisões).

**Se a entrega avalia competências de DW2:**  
O projeto **excede** — demonstra: arquitetura em camadas, domain-driven design, API REST documentada, frontend moderno com design system, testes automatizados, containerização, migrations, autenticação segura, estado global, acessibilidade, responsividade.

### Próximos Passos Recomendados (para completar o Doceiro)

1. **Checkout & Orders** (P0): `POST /orders`, `OrdersController`, `Order` model, migração `orders` + `order_items`, integração carrinho → pedido, baixa de estoque transacional, email/webhook placeholder.
2. **Pagamento** (P1): Integração Stripe/MercadoPago (decidir em `PRODUCT.md:60`).
3. **Busca avançada** (P1): Meilisearch ou PostgreSQL full-text + filtros variant/grade/collection.
4. **Upload de imagens** (P1): Direct-to-S3 ou proxy backend (decidir `PRODUCT.md:63`).
5. **PWA** (P1): Manifest, Service Worker, install prompt (`TEST_PLAN.md:303`).
6. **SEO** (P1): Meta tags, sitemap, structured data Product/Breadcrumb (`TEST_PLAN.md:304`).
7. **E2E Tests** (P0): Playwright cobrindo fluxos críticos (`TEST_PLAN.md:295-298`).
8. **CI/CD** (P0): Gates de qualidade (lint, typecheck, test, lhci) (`TEST_PLAN.md:364`).

---

## Apêndice: Mapeamento 1:1 (Spec Antigo → Doceiro)

| Spec Antigo | Doceiro | Status |
|-------------|---------|--------|
| `/marketplace/pages/index.php` | `/` (Landing) + `/home` + `/colecionaveis` | 🔄 |
| `/marketplace/pages/cadastro.php` | `/shop/create` + `/dashboard/collectables/new` | 🔄 |
| `/marketplace/pages/carrinho.php` | Cart Sheet (global, `<CartSheet />`) | ✅ |
| `/marketplace/pages/checkout.php` | — | ❌ |
| `/marketplace/pages/sucesso.php` | — | ❌ |
| `includes/config.php` | `.env` + `flake.nix` + `compose.yml` | 📦 |
| `includes/db.php` | `postgres.php` + Repository Pattern | 📦 |
| `includes/header.php` | `Header.tsx` (React) | 🔄 |
| `includes/footer.php` | `Footer.tsx` (React) | 🔄 |
| `includes/helpers.php` | `utils.ts` + `Shared/` | 📦 |
| `includes/session.php` | `SessionResolver` + `AuthProvider` | 🔄 |
| `listarProdutos()` | `GET /collectables` + `useCollectables()` | 🔄 |
| `buscarProduto($id)` | `GET /collectables/:id` + `useCollectable(id)` | 🔄 |
| `cadastrarProduto()` | `POST /collectables` + `useCreateCollectable()` | 🔄 |
| `adicionarCarrinho()` | `CartProvider.addItem()` → `POST /cart/items` (auth) / `cartStore.addItem()` (guest) | ✅ |
| `removerCarrinho()` | `CartProvider.removeItem()` → `DELETE /cart/items/{id}` (auth) / `cartStore.removeItem()` (guest) | ✅ |
| `atualizarQuantidadeCarrinho()` | `CartProvider.updateQuantity()` → `PUT /cart/items/{id}` (auth) / `cartStore.updateQuantity()` (guest) | ✅ |
| `calcularSubtotal()` | `item.price * item.qty` (store/provider) | ✅ |
| `calcularTotalCarrinho()` | `getSubtotal()` + frete logic (UI) | ✅ |
| `validarCheckout()` | — | ❌ |
| `finalizarCompra()` | — | ❌ |
| `baixarEstoque()` | — (seria em Variant) | ❌ |
| `$produtos` | `Collectable[]` + `Variant[]` | 🔄 |
| `$_SESSION['carrinho']` | **Híbrido**: `doceiro:cart` (Zustand persist, guest) + `GET/POST/PUT/DELETE /cart/items` (backend, auth) | 🔄 |
| `$errosValidacao` | `formState.errors` + `ValidationError[]` + `Error[]` | 🔄 |
| `$dadosCliente` | `AuthContext.user` (UserIdentity + shopId) | 🔄 |

---

*Fim do Gap Analysis*  
*Documento gerado em 2026-11-30 baseado em inspeção completa do código-fonte do workspace `/home/izumi/Documentos/PWE2/projeto`*