# PRODUCT.md — Doceiro

> **Product truth only.** No design decisions here. This file is the single source of truth for what the product *is*, *who it's for*, and *what it must do*. Design lives in DESIGN.md and surface briefs.

---

## 1. Product Identity

| Field | Value |
|-------|-------|
| **Name** | Doceiro |
| **Tagline** | mercado de colecionáveis fofos |
| **Description** | E-commerce marketplace especializado em colecionáveis artesanais: bonecos, art toys, chaveiros, plush e adesivos feitos à mão. Cada peça é única, pintada à mão, enviada em embalagem-presente com laço, cartão de gratidão e adesivo surpresa. |
| **Category** | E-commerce / Marketplace de nicho (colecionáveis kawaii/coquette) |
| **Stage** | MVP funcional → expansão visual e UX completa |
| **Platform** | Web (responsive, mobile-first) — PWA-ready |
| **Primary Locale** | pt-BR |
| **Supported Locales** | pt-BR (futuro: en, es) |

---

## 2. Target Audience

### Primary: Colecionadoras apaixonadas por estética coquette/kawaii
- **Idade**: 18–35 anos
- **Perfil**: Valorizam o artesanal, o "feito à mão", a experiência de unboxing
- **Comportamento**: Compram por impulso emocional, colecionam séries, compartilham no Instagram/TikTok
- **Dores**: Produtos massificados, embalagens sem graça, frete caro, falta de curadoria

### Secondary: Presenteadoras
- Compram para amigas, namoradas, irmãs
- Precisam de facilidade: filtros por categoria, wishlist, embalagem pronta

---

## 3. Core Value Proposition

| Pilar | Promessa |
|-------|----------|
| **Artesanal real** | Cada peça pintada à mão, pinceladas visíveis — nada de fábrica |
| **Unboxing experiencia** | Caixinha com laço, cartão escrito à mão, adesivo surpresa |
| **Curadoria coquette** | Seleção estética coerente: rosa baby, lilás, verde menta, butter cream |
| **Frete acessível** | Grátis acima de R$ 199; embalagem protetora e bonita |
| **Comunidade** | Wishlist compartilhável, avisos de restock, programa de fidelidade futuro |

---

## 4. Key User Journeys

### 4.1 Descoberta & Navegação
1. Landing no hero → "Explorar coleção"
2. Filtros: categoria (figuras, chaveiros, plush, adesivos), ordenação (amados, preço, novidades)
3. Busca por texto livre
4. Grid responsivo (2 col mobile → 4 col desktop)
5. Card de produto: imagem, badge (novo/popular), preço, rating, botão + carrinho

### 4.2 Detalhe do Produto (futuro)
- Galeria de imagens (zoom, múltiplos ângulos)
- Descrição completa + cuidados (lavar à mão, água fria)
- Seletor de variante (cor/tamanho se aplicável)
- Rating com breakdown
- "Também vai gostar" (cross-sell)

### 4.3 Carrinho & Checkout
- Sheet lateral (right) acessível via header
- Quantity input com stepper acessível
- Subtotal formatado em BRL
- Botão "Finalizar compra" → redireciona para checkout externo (Mercado Pago/Stripe) ou fluxo próprio futuro
- Empty state encantador quando vazio

### 4.4 Wishlist / Lista de Desejos
- Input: apelido, email, cor favorita da coleção
- Toggle: receber promoções
- Checkbox: "manter escondido likes exóticas" (fun)
- Progress bar de completude
- Salva no localStorage / backend futuro

### 4.5 Tema & Personalização
- Toggle light/dark (persistido)
- Cores pastel suaves em ambos os modos
- Futuro: seletor de "cor da coleção" (rosa/lilás/menta) que adapta acentos

---

## 5. Functional Requirements

### Must Have (MVP Atual)
- [x] Home com hero, filtros, grid de produtos, paginação
- [x] Product card: imagem, nome, descrição, preço, rating, badge, add-to-cart
- [x] Carrinho lateral (sheet) com quantity, remoção, subtotal
- [x] Busca client-side no grid
- [x] Tema light/dark persistido
- [x] Toast notifications
- [x] Empty states (grid vazio, carrinho vazio, wishlist)
- [x] Componentes UI base: button, input, select, card, badge, tabs, accordion, dialog, sheet, tooltip, pagination, breadcrumb, skeleton, progress, radio, checkbox, switch, slider, dropdown, avatar, alert, table, separator, label, textarea

### Should Have (Próxima Fase)
- [ ] Página de detalhe do produto (PDP)
- [ ] Wishlist persistida + compartilhável (link único)
- [ ] Filtros server-side + URL state (shareable filters)
- [ ] Checkout integrado (Stripe/Mercado Pago)
- [ ] Autenticação (magic link / social)
- [ ] Pedidos / histórico
- [ ] Programa de fidelidade (pontos por compra, indicação)

### Nice to Have
- [ ] PWA (install prompt, offline cache de assets)
- [ ] Modo "presente" (embalagem especial, cartão personalizado, endereço diferente)
- [ ] Notificações push (restock, promoções)
- [ ] Affiliate / creator program
- [ ] Blog / lookbook editorial

---

## 6. Non-Functional Requirements

| Requisito | Especificação |
|-----------|---------------|
| **Performance** | LCP < 2.5s, CLS < 0.1, TBT < 200ms; images WebP/AVIF, lazy-load, critical CSS inlined |
| **Acessibilidade** | WCAG 2.1 AA: contraste, foco visível, ARIA landmarks, labels, live regions, motion reduction, keyboard navigation |
| **Responsividade** | Mobile-first: 320px–1440px+; breakpoints: sm 640, md 768, lg 1024, xl 1280, 2xl 1536 |
| **Internacionalização** | i18n-ready (chaves em pt-BR), RTL-aware components |
| **Browser Support** | Últimas 2 versões: Chrome, Firefox, Safari, Edge |
| **SEO** | Meta tags, Open Graph, JSON-LD Product/Organization, sitemap.xml, robots.txt |
| **Analytics** | GA4 + eventos custom (view_item, add_to_cart, begin_checkout, purchase) |
| **Error Handling** | Error boundary global, fallback UI, retry, Sentry-ready |

---

## 7. Content & Copy Guidelines

- **Tom de voz**: Doce, acolhedor, levemente lúdico — "você" informal, emojis sutis (✿, ♡, 💌, ✨)
- **Terminologia**: "colecionáveis" (não "produtos"), "caixinha" (não "pedido"), "peça" (não "item")
- **Microcopy**: Empty states com personalidade, toasts com carinho, loading states suaves
- **Acessibilidade no copy**: Textos de link descritivos, alt texts informativos, labels ocultos onde necessário

---

## 8. Technical Architecture

- **Build**: Parcel 2 (zero-config, fast HMR)
- **CSS**: Tailwind CSS v4 (OKLCH colors, CSS-first config)
- **JS Framework**: Alpine.js 3 (reactivity, x-data, stores)
- **Components**: Custom Elements (Web Components) via `BaseElement` — `z-*` prefix
- **State**: Alpine stores (`$store.cart`, `$store.theme`) + localStorage persistence
- **API**: Repository pattern (mock ↔ HTTP), composition root em `composition.ts`
- **Types**: TypeScript strict, domain entities em `src/domain/entities/`
- **Testing**: Vitest + happy-dom (unit + render tests)
- **Lint/Format**: Biome
- **Fonts**: Lora (display, serif, italic) + Quicksand (sans, UI) — Google Fonts

---

## 9. Current Visual System (Incumbent)

> Documentado para referência; redesign pode substituir parcial/totalmente.

### Paleta (OKLCH) — Light
| Token | Valor | Uso |
|-------|-------|-----|
| `--background` | `oklch(0.972 0.016 82)` | Canvas principal (butter cream) |
| `--foreground` | `oklch(0.422 0.048 32)` | Texto principal |
| `--primary` | `oklch(0.652 0.123 3.5)` | Rosa dusty — botões primários, links, badges |
| `--secondary` | `oklch(0.896 0.04 303)` | Lilás mauve — cards secundários, chips |
| `--muted` | `oklch(0.942 0.02 94)` | Blush pink — inputs, backgrounds sutis |
| `--accent` | `oklch(0.932 0.032 174)` | Verde menta — highlights, badges sucesso |
| `--card` | `oklch(0.99 0.008 88)` | Superfície de cards |
| `--border` | `oklch(0.915 0.022 88)` | Bordas suaves |
| `--ring` | `oklch(0.761 0.133 3.5)` | Focus ring (rosa) |

### Dark Mode
- Background mais escuro (oklch 0.32), foreground claro (0.93)
- Primary mais vibrante (0.78), mantém identidade rosa
- Bordas com transparência (10%)

### Tipografia
- **Display**: Lora (serif, italic para títulos hero) — `font-display`
- **UI/Sans**: Quicksand (400–700) — `font-sans`
- Escala: clamp fluida, `text-base` = 1rem

### Raio & Sombras
- `--radius`: 1rem (16px) — "coquette radius", maior e mais suave
- `--shadow-soft`: 3 camadas + inset highlight — cartões "fofinhos"
- `--shadow-glow`: Ring rosa 4px 18% — focus/hover especial

### Hero Gradient (`.coquette-hero`)
- 3 radial gradients (rosa, lilás, menta) + linear butter cream → background

---

## 10. Design Direction (Brief para o Redesign)

> **Este é o brief que guia o DESIGN.md e o new-work.**

### Estética Alvo: **Coquette Pastel — "Bem Coquete"**
- **Paleta**: Rosa baby (primary), lilás, verde menta, butter cream, blush — tudo pastel, baixa saturação, alta luminosidade
- **Personalidade**: Delicada, romântica, nostálgica, "fofinha" sem ser infantil — think: bows, lace, florals, handwritten accents, pearl details
- **Moodboard keywords**: coquette aesthetic, balletcore, vintage kawaii, pastel goth soft, cottagecore kawaii, sanrio vintage, lolita fashion pastel

### Princípios de UI
1. **Softness first** — raios generosos (16px+), sombras suaves em camadas, transições 200–300ms ease-out
2. **Breathing room** — spacing scale generosa (4, 8, 12, 16, 24, 32, 48, 64), grids com gap confortável
3. **Delightful details** — ícones decorativos (✿, ♡, ✨, 💌), micro-animações (bounce sutil no add-to-cart, shimmer no skeleton), hover states que "respiram"
4. **Typography as personality** — Lora italic para headlines (romântico), Quicksand para UI (legível, amigável)
5. **Color restraint** — Primary rosa para ações principais; secundário lilás/menta para variedade; nunca mais de 2 cores fortes na mesma viewport
6. **Accessibility baked in** — Contraste AA em todos os tokens, focus rings visíveis (rosa glow), motion reduction respeitado, semantic HTML

### Componentes-chave para elevar
- **Hero**: Mais imersivo, gradient animado sutil, ilustração/decoração SVG
- **Product Card**: Imagem com aspect-ratio fixo, hover scale + shadow glow, badge animado, add-to-cart com feedback visual (bounce + toast)
- **Cart Sheet**: Animação slide suave, empty state ilustrado, quantity stepper tactile
- **Forms**: Inputs com label flutuante, focus glow rosa, validação inline gentil
- **Navigation**: Sticky header com blur, logo animado, carrinho com badge pulsante
- **Empty States**: Ilustrações custom (SVG), copy acolhedor, CTA claro
- **Toasts**: Slide-in lateral, icon por variante, auto-dismiss com barra de progresso

### Motion Language
- **Easing**: `cubic-bezier(0.34, 1.56, 0.64, 1)` (bounce suave) para entrada; `ease-out` para saída
- **Duration**: 150ms (micro), 250ms (padrão), 400ms (macro/layout)
- **Reduced motion**: Desativa bounces, mantém fades/slides essenciais

---

## 11. Open Questions / Decisions Needed

1. **Checkout**: Próprio ou redirecionamento (Stripe Checkout / Mercado Pago)?
2. **Auth**: Magic link email-only ou social (Google/GitHub)?
3. **Backend**: Manter mock + futura API própria, ou integrar com plataforma (Shopify Headless, Medusa, VTEX)?
4. **Imagens**: CDN próprio (Cloudinary, Uploadcare) ou local otimizado?
5. **Wishlist**: Compartilhável via URL única (param `?wishlist=uuid`) — prioridade?
6. **PWA**: Install prompt + offline — fase 1 ou 2?
7. **Internacionalização**: Só pt-BR no MVP ou preparar i18n desde já?

---

## 12. Success Metrics (North Stars)

| Métrica | Target MVP | Target Pós-Launch |
|---------|------------|-------------------|
| **Conversion Rate** | 1.5% | 3%+ |
| **Avg Order Value** | R$ 180 | R$ 250+ |
| **Cart Abandonment** | < 75% | < 60% |
| **Return Visitor Rate** | 20% | 35%+ |
| **Wishlist Creation** | 15% sessões | 25%+ |
| **LCP (mobile)** | < 2.5s | < 1.8s |
| **Acessibilidade (axe)** | 0 violations AA | 0 violations AAA (critical paths) |

---

*Última atualização: 2026-11-30 — Versão 1.0 (init)*