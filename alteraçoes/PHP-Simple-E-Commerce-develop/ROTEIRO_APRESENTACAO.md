# Doceiro — Roteiro de Apresentação do Sistema Completo

> **Objetivo**: Demonstrar o marketplace de colecionáveis **Doceiro** (backend PHP 8.5/PostgreSQL/Redis + frontend React 19/TypeScript/Tailwind v4) com arquitetura limpa, zero mocks no frontend, testes automatizados e tema visual "90s Japanese Arcade Prize Corner + Coquette Pastel".

---

## 1. Visão Geral (2 min)

| Item | Detalhe |
|------|---------|
| **Nome** | Doceiro — Marketplace de Colecionáveis |
| **Stack Backend** | PHP 8.5, PostgreSQL 16, Redis 7, Docker Compose |
| **Stack Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Zustand, TanStack Query, shadcn/ui |
| **Arquitetura** | Clean Architecture: Models → Repositories → DTOs → Controllers → Routes |
| **Autenticação** | Sessão via HttpOnly cookies (`SameSite=Lax`), `axios.withCredentials = true` |
| **Testes** | Backend: 178 testes PHPUnit (538+ assertions) • Frontend: Vitest + Playwright (planejado) |
| **Seed** | `docker compose exec backend php seed.php --fresh` → 17 usuários, 8 lojas, 8 coleções, ~50 colecionáveis, ~180 variantes, ~90 tags, 34 listas, ~160 itens, impressões reais |
| **Contas de teste** | `buyer@test.com`, `buyer2@test.com`, `buyer3@test.com`, `seller@test.com`, `seller2@test.com`, `seller3@test.com`, `admin@test.com` (senha: `Test123!`) |

---

## 2. Fluxo de Demonstração (15–20 min)

### 2.1 Landing Page (`/`) — 3 min
1. **Abrir** `http://localhost:3000`
2. **Destacar**:
   - Hero com identidade visual (gradientes pastel, tipografia "display" itálica, sparkles animados)
   - **Trust indicators reais**: contadores vindos da API (`/shops`, `/collectables`, `/impressions/recent`)
   - Seção "Como funciona" (3 passos)
   - **Depoimentos reais** → impressões recentes do banco (`GET /impressions/recent?limit=3`)
   - CTA "Explorar marketplace" → `/colecionaveis`
3. **Navegação rápida** (barra sticky lg:top-16) com anchors suaves

### 2.2 Marketing Page — Catálogo (`/colecionaveis`) — 3 min
1. **Abrir** `/colecionaveis`
2. **Mostrar**:
   - Filtros laterais: busca, loja, coleção (debounced, TanStack Query)
   - Grid responsivo de `ProductCard` (imagem, nome, preço base, variantes, badge de estoque, rating médio)
   - **Botão "Quero este"** → adiciona ao carrinho backend (requer login)
   - **Botão coração** → wishlist backend (requer login)
   - Paginação real (quando implementada) / scroll infinito
3. **Clique em um card** → navega para `/product/:id`

### 2.3 Product Detail Page (`/product/:id`) — 4 min
1. **Galeria**: imagem principal + thumbnails (clique troca imagem principal)
2. **Informações**: nome, descrição, tags, preço base
3. **Variantes reais** (do banco):
   - Cards clicáveis com nome, condição (Mint/Near Mint/…), grading (PSA 10/BGS 9.5/…), preço override, estoque
   - Estoque baixo → badge "Só X em estoque"
   - Esgotado → card desabilitado + overlay "Esgotado"
4. **Seletor de quantidade** (`QuantityInput`) com min/max = estoque da variante
5. **Ações**:
   - "Quero este" → `POST /cart/items` (toast sucesso/erro)
   - "Wishlist" → `POST /wishlist/items` (toggle, coração preenche)
6. **Impressões da comunidade** (`GET /collectables/:id/impressions`):
   - Rating médio + contagem
   - Cards com nickname, estrelas, conteúdo, data
   - **Formulário de nova impressão** (requer login) → `POST /collectables/:id/impressions`
7. **Relacionados** (mesma loja, exclui o atual, limite 4) → `ProductCard` reais

### 2.4 Carrinho (Cart Sheet — ícone topo direito) — 2 min
1. **Abrir** carrinho (Slide-over right)
2. **Mostrar**:
   - Itens com imagem, nome, variante, condição, preço efetivo, `QuantityInput`
   - Subtotal calculado no frontend (`price × quantity`)
   - "Adicionar tudo ao carrinho" (wishlist → cart)
   - Botão "Finalizar compra" (placeholder — próximo passo: checkout)
3. **Estado não autenticado**: tela amigável "Entre na sua conta para salvar e ver seus itens" + botão "Entrar"

### 2.5 Wishlist Page (`/wishlist`) — 2 min
1. **Abrir** `/wishlist` (requer login)
2. **Lista real** (`GET /wishlist`):
   - Card por item: imagem, nome, variante/condição, preço efetivo, seletor quantidade
   - "Adicionar" (move para cart) + "Remover" (DELETE `/wishlist/items/:id`)
   - Resumo: total de peças + valor estimado
   - "Adicionar tudo ao carrinho" (loop `addItem` + abre cart sheet)
3. **Empty state**: ilustração + CTA "Explorar colecionáveis"
4. **Loading / Error skeletons** reais

### 2.6 Autenticação — 2 min
1. **Login** (`/login`): email + senha → cookie `session_id` HttpOnly
2. **Registro** (`/cadastro`): nome, nickname, email, senha → fluxo verificação (temp_user) → login
3. **Logout**: limpa cookie, invalida sessão server-side
4. **Persistência**: recarregar página → usuário mantido (`GET /auth/me`)

### 2.7 Dashboard do Vendedor (`/dashboard/*`) — 2 min
1. **Login** como `seller@test.com`
2. **Abrir** `/dashboard` → sidebar + header compartilhados
3. **Abas**:
   - **Visão Geral**: cards de estatísticas (colecionáveis, variantes, impressões, valor em estoque)
   - **Meus Colecionáveis**: tabela com ações (editar, variantes, impressões)
   - **Minhas Variantes**: CRUD completo (nome, condição, grading, quantidade, preço override, imagem)
   - **Minha Loja**: edição de nome/banner
   - **Impressões**: lista de reviews recebidos
4. **Criar colecionável** → modal com abas (Básico, Imagens, Variantes, Tags)

### 2.8 Vitrine da Loja (`/shop/:shopId`) — 1 min
1. **Abrir** loja de um seller
2. **Header**: banner, nome, avatar, contadores reais (colecionáveis, variantes, impressões)
3. **Grid** de produtos da loja (mesmo `ProductCard` do catálogo)
4. **Links funcionais** (removidos placeholders "Brasil", "Loja Oficial", etc.)

### 2.9 Admin Dashboard (`/admin`) — 2 min
1. **Login** como `admin@test.com`
2. **Abrir** `/admin`
3. **Cards de estatísticas reais**:
   - Usuários (`GET /users`)
   - Lojas (`GET /shops`)
   - Colecionáveis (`GET /collectables`)
   - Variantes (soma `variantsCount`)
4. **Abas**:
   - **Visão Geral**: placeholder feed de atividade
   - **Usuários**: tabela com busca, email, loja, data, actions dropdown (ver/editar/excluir)
   - **Lojas**: placeholder para moderação futura
5. **Role check**: `AdminRoute` permite qualquer autenticado (próximo: `user.role === 'admin'`)

---

## 3. Arquitetura & Código (5 min)

### 3.1 Backend — Clean Architecture
```
src/app/
├── Models/           # Entidades ricas (User, Shop, Collectable, Variant, Impression, …)
├── Repositories/     # Interfaces (IUsersRepository, ICollectablesRepository, …)
│   ├── Postgres*     # Implementações SQL (PDO, prepared statements)
│   └── InMemory*     # Fakes para testes unitários rápidos
├── DTOs/             # Request/Response tipados + atributos OpenAPI
├── Controllers/      # HTTP handlers magros (validação → repository → DTO → response)
├── Routes/           # Closure roteador (atributos #[ApiOperation], #[ApiResponse])
├── Shared/           # Base Model, Controller, Request, Response, SessionResolver, Errors
├── Database/         # Phinx migrations (FKs raw SQL, soft deletes)
│   ├── Factories/    # 13 factories (FakerPHP) — User, Shop, Collectable, Variant, Tag, Impression, …
│   └── Seeders/      # DatabaseSeeder.php (seed determinístico + volume Faker)
└── seed.php          # CLI runner (parse DATABASE_URL → pgsql DSN)
```

### 3.2 Frontend — Feature-Based + Providers
```
src/
├── components/
│   ├── providers/    # AuthProvider, CartProvider, ThemeProvider, DashboardSidebarContext
│   ├── ui/           # shadcn/ui adaptado (Button, Card, Sheet, Rating, QuantityInput, …)
│   ├── layout/       # Header, Footer, DashboardLayout, DashboardSidebar
│   └── marketplace/  # ProductCard, CartSheet, StorefrontShowcase
├── hooks/            # useAuth, useShops, useCollectables, useCart, useWishlist, useImpressions
├── lib/
│   ├── api.ts        # Axios instance + TODAS as chamadas tipadas + DTO mappers
│   └── utils.ts      # cn(), formatCurrency(), …
├── pages/            # Landing, Home, Colecionaveis, ProductDetail, Wishlist, Login, Register, ShopStorefront, Dashboard/*, Admin
└── App.tsx           # Rotas + AuthRoute/AdminRoute + providers wrap
```

### 3.3 Pontos-Chave Técnicos
| Tópico | Decisão |
|--------|---------|
| **Zero mocks no frontend** | `useMockProducts()` removido; `useProducts` deletado; `cart-store.ts` (Zustand+localStorage) substituído por `CartProvider` + TanStack Query |
| **Carrinho/Wishlist backend** | `GET/POST/PUT/DELETE /cart`, `/wishlist` + `CollectableListResponseDTO` com `effective_price`, `variant_*` |
| **Impressões** | `content` (não `comment`), `reviewer_nickname`, `GET /impressions/recent` para landing |
| **Variantes & Estoque** | `variants_count` + `stock` (soma `quantity` ≥ 0) no `CollectableCollectionResponseDTO` |
| **CORS + Credentials** | `Access-Control-Allow-Origin: <origin>` + `Vary: Origin` + `Allow-Credentials: true` |
| **Seed determinístico** | Usuários fixos + Faker para volume; `ImpressionFactory::makeForCollectable` garante impressões nos primeiros 6 colecionáveis |
| **Testes backend** | InMemory repositories → 178 testes, 0 dependência de DB; Integration suite comentada no `phpunit.xml` |
| **Testes frontend** | Vitest (unit) + Playwright (E2E planejado); shims `matchMedia`, `ResizeObserver`, `IntersectionObserver` em `tests/setup.ts` |

---

## 4. Scripts Úteis (para mostrar no terminal)

```bash
# Subir stack completa
docker compose up -d

# Seed fresco (limpa + cria tudo)
docker compose exec backend php seed.php --fresh

# Rodar testes backend
docker compose exec backend php vendor/bin/phpunit

# Rodar testes frontend
cd frontend && pnpm vitest run

# Build frontend (produção)
cd frontend && pnpm build

# Logs backend
docker compose logs -f backend

# Acessar container backend
docker compose exec backend bash
```

---

## 5. URLs de Referência Rápida

| Rota | Descrição |
|------|-----------|
| `http://localhost:3000/` | Landing page |
| `http://localhost:3000/colecionaveis` | Catálogo público (marketing) |
| `http://localhost:3000/product/:id` | PDP completo |
| `http://localhost:3000/wishlist` | Wishlist (auth) |
| `http://localhost:3000/login` / `/cadastro` | Auth |
| `http://localhost:3000/dashboard` | Dashboard vendedor |
| `http://localhost:3000/shop/:shopId` | Vitrine loja |
| `http://localhost:3000/admin` | Admin dashboard |
| `http://localhost:8080/docs` | Swagger UI (OpenAPI 3.1) |
| `http://localhost:8080/openapi.json` | Spec JSON |

---

## 6. Próximos Passos (Roadmap)

| Prioridade | Item |
|------------|------|
| **Alta** | Checkout / Pedidos (Orders) + pagamentos (Mercado Pago/Stripe) |
| **Alta** | Playwright E2E: auth flow, add-to-cart, wishlist, PDP, admin users |
| **Média** | Role `admin` real no User + `AdminRoute` guard |
| **Média** | Paginação real no catálogo e vitrine (cursor/offset) |
| **Média** | Upload de imagens (S3/MinIO) + `multipart/form-data` |
| **Baixa** | Notificações (email/push) + webhooks |
| **Baixa** | Internacionalização (i18n) pt-BR/en-US |
| **Baixa** | PWA (service worker, manifest, offline wishlist) |

---

## 7. Checklist de Demo (antes de apresentar)

- [ ] `docker compose up -d` rodando saudável
- [ ] `php seed.php --fresh` executado (impressões > 0)
- [ ] Frontend buildado (`pnpm build`) ou `vite` dev server
- [ ] Contas de teste funcionando (login buyer/seller/admin)
- [ ] Navegador em aba anônima para testar estado não-autenticado
- [ ] Swagger UI aberto para mostrar contratos OpenAPI
- [ ] Terminal pronto para rodar `phpunit` e `vitest`

---

## 8. Talking Points de Encerramento

1. **"Zero mocks no frontend"** — todo dado vem da API real; localStorage só para UI state (theme, sidebar)
2. **"Clean Architecture no PHP"** — Models puros, Repositories intercambiáveis (Postgres/InMemory), DTOs tipados com atributos OpenAPI
3. **"Seed realista para dev/test"** — 1 comando popula tudo; factories usam FakerPHP; impressões garantidas nos primeiros itens
4. **"Tema visual coeso"** — OKLCH palette, tokens Tailwind v4, animações sutis, acessibilidade (ARIA, focus-visible, skeletons)
5. **"Testes como documentação"** — 178 testes backend cobrem regras de negócio; frontend testa render + integração TanStack Query
6. **"Pronto para escalar"** — Docker Compose, migrations versionadas, CORS credentials, sessão stateless-ready (Redis sessions planejado)

---

**Tempo total sugerido**: 25–30 min (demo) + 5–10 min (Q&A)