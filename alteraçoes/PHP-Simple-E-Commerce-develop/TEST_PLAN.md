# Roteiro de Testes - Doceiro Marketplace

## 1. Visão Geral

Este documento define o roteiro de testes para o marketplace Doceiro, cobrindo funcionalidades críticas, fluxos de usuário, casos de borda e critérios de aceite.

---

## 2. Escopo de Testes

### 2.1 Funcionalidades Core

| Área | Prioridade | Descrição |
|------|------------|-----------|
| **Autenticação** | P0 | Login, registro, logout, sessão persistente |
| **Marketplace Público** | P0 | Landing, catálogo, busca, filtros, detalhes do produto |
| **Carrinho & Checkout** | P0 | Adicionar/remover itens, quantidade, resumo, finalização |
| **Wishlist** | P1 | Criar, editar, compartilhar, adicionar ao carrinho |
| **Dashboard Loja** | P0 | CRUD colecionáveis, tags, pedidos, analytics |
| **Vitrine da Loja** | P1 | Banner, produtos, categorias, busca interna |
| **Layout Unificado** | P0 | Header/Footer consistentes em todas as páginas |

### 2.2 Fora do Escopo (MVP)
- Pagamento real (integração Stripe/MercadoPago)
- Notificações push/email
- Sistema de avaliações/comentários
- Painel admin completo

---

## 3. Cenários de Teste por Funcionalidade

### 3.1 Autenticação

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| AUTH-01 | Registro de novo usuário (comprador) | Usuário não logado | 1. Acessar `/cadastro`<br>2. Preencher nome, email, senha<br>3. Submeter | Redirecionado para `/shop/create` (criar loja) ou `/colecionaveis` |
| AUTH-02 | Registro de novo usuário (lojista) | Usuário não logado | 1. Acessar `/cadastro`<br>2. Preencher dados + criar loja<br>3. Submeter | Loja criada, redirecionado para `/dashboard` |
| AUTH-03 | Login válido | Usuário cadastrado | 1. Acessar `/login`<br>2. Preencher credenciais corretas<br>3. Submeter | Logado, redirecionado para página anterior ou `/` |
| AUTH-04 | Login inválido | Usuário cadastrado | 1. Acessar `/login`<br>2. Email/senha incorretos<br>3. Submeter | Erro exibido, permanece na página |
| AUTH-05 | Logout | Usuário logado | 1. Clicar no menu do usuário<br>2. Clicar "Sair" | Deslogado, redirecionado para `/` |
| AUTH-06 | Sessão persistente (refresh) | Usuário logado | 1. Fazer login<br>2. Recarregar página (F5) | Permanece logado |
| AUTH-07 | Rota protegida sem login | Usuário não logado | 1. Acessar `/dashboard` diretamente | Redirecionado para `/login` |
| AUTH-08 | Rota lojista sem shopId | Usuário logado sem loja | 1. Acessar `/dashboard` | Redirecionado para `/shop/create` |

### 3.2 Layout Unificado (Header/Footer)

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| LAY-01 | Header visível na Landing | - | 1. Acessar `/` | Header com logo, nav, carrinho, login/criar loja |
| LAY-02 | Header visível no Catálogo | - | 1. Acessar `/colecionaveis` | Header idêntico ao da Landing |
| LAY-03 | Header visível no Detalhe | - | 1. Acessar `/product/:id` | Header idêntico |
| LAY-04 | Header visível no Dashboard | Usuário logado com loja | 1. Acessar `/dashboard` | Header idêntico + avatar do usuário |
| LAY-05 | Header visível na Vitrine | - | 1. Acessar `/shop/:shopId` | Header idêntico |
| LAY-06 | Footer visível em todas as páginas | - | 1. Navegar por todas as rotas | Footer consistente (links, benefícios, copyright) |
| LAY-07 | Carrinho abre em qualquer página | Itens no carrinho | 1. Clicar ícone carrinho no header | Sheet abre com itens corretos |
| LAY-08 | Contador do carrinho sincronizado | Itens no carrinho | 1. Adicionar item em qualquer página | Badge atualiza em tempo real |
| LAY-09 | Tema (light/dark) persistente | - | 1. Alternar tema<br>2. Navegar entre páginas<br>3. Recarregar | Tema mantido |
| LAY-10 | Responsividade header | - | 1. Redimensionar viewport (320px, 768px, 1024px, 1440px) | Layout adapta: hamburger menu mobile, nav visível desktop |

### 3.3 Marketplace Público (Catálogo)

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| CAT-01 | Listagem de colecionáveis | Dados seedados | 1. Acessar `/colecionaveis` | Grid de produtos visível (máx 4 colunas, gap ≥24px) |
| CAT-02 | Busca por termo | Dados seedados | 1. Digitar no input de busca<br>2. Enter/click buscar | Resultados filtrados por nome/descrição |
| CAT-03 | Filtro por categoria | Dados seedados | 1. Clicar categoria nos tabs/chips | Apenas produtos da categoria |
| CAT-04 | Filtro por faixa de preço | Dados seedados | 1. Selecionar min/max preço | Produtos dentro da faixa |
| CAT-05 | Ordenação | Dados seedados | 1. Selecionar "Mais novos", "Menor preço", etc | Lista reordenada |
| CAT-06 | Paginação/Load More | >20 produtos | 1. Scroll final ou clicar "Carregar mais" | Próxima página carregada |
| CAT-07 | Estado vazio (sem resultados) | Busca sem match | 1. Buscar termo inexistente | Mensagem "Nenhum resultado" + botão limpar |
| CAT-08 | Card do produto - info visível | Produtos listados | 1. Inspecionar card | Imagem, nome, preço, badge (se houver), rating |
| CAT-09 | Hover/focus no card | - | 1. Hover no card<br>2. Tab para card | Elevação (shadow-hover), foco visível (ring) |
| CAT-10 | Acessibilidade grid | - | 1. Navegar por teclado (Tab/Setas)<br>2. Screen reader | Role="list", listitem, labels corretos |

### 3.4 Detalhe do Produto

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| PDP-01 | Carregamento do produto | Produto existe | 1. Acessar `/product/:id` | Galeria, nome, preço, descrição, rating, categoria |
| PDP-02 | Produto inexistente | ID inválido | 1. Acessar `/product/invalid-id` | Estado vazio: "Colecionável não encontrado" + link voltar |
| PDP-03 | Badge de edição limitada | Produto com badge | 1. Ver produto com badge | Badge "Edição Limitada" ou "Popular" visível |
| PDP-04 | Estado esgotado | Produto sem estoque | 1. Ver produto esgotado | Overlay "Esgotado", botão desabilitado |
| PDP-05 | Adicionar ao carrinho | Produto em estoque | 1. Selecionar quantidade<br>2. Clicar "Quero este" | Toast sucesso, carrinho atualizado, sheet abre |
| PDP-06 | Quantidade > estoque | Produto com estoque 3 | 1. Tentar adicionar 5 | Input limita ao máximo, ou erro no submit |
| PDP-07 | Adicionar à wishlist | - | 1. Clicar "Wishlist" | Toast/feedback (funcionalidade futura) |
| PDP-08 | Benefícios visíveis | - | 1. Scroll para benefícios | 4 cards: Frete, Seguro, Embalagem, Troca |
| PDP-09 | Breadcrumb funcional | - | 1. Clicar "Início" ou "Colecionáveis" | Navega para rota correspondente |
| PDP-10 | Produtos relacionados | - | 1. Ver seção "Também vai amar" | 4 placeholders skeleton (futuro: reais) |

### 3.5 Carrinho (Cart Sheet)

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| CRT-01 | Abrir carrinho vazio | Carrinho vazio | 1. Clicar ícone carrinho | Sheet abre: "Carrinho vazio" + link explorar |
| CRT-02 | Abrir carrinho com itens | 1+ itens | 1. Clicar ícone carrinho | Lista itens: imagem, nome, preço, qty, subtotal |
| CRT-03 | Alterar quantidade | Item no carrinho | 1. Usar +/- no QuantityInput | Subtotal e total atualizam |
| CRT-04 | Remover item | Item no carrinho | 1. Clicar remover (trash) | Item removido, total atualiza |
| CRT-05 | Limpar carrinho | Itens no carrinho | 1. Remover todos | Volta ao estado vazio |
| CRT-06 | Frete grátis badge | Subtotal < 199 | 1. Ver resumo | "Frete grátis acima de R$ 199" |
| CRT-07 | Frete grátis aplicado | Subtotal ≥ 199 | 1. Ver resumo | Frete = R$ 0,00 |
| CRT-08 | Embalagem-presente inclusa | - | 1. Ver resumo | Linha "Embalagem-presente: Inclusa 💌" |
| CRT-09 | Botão "Finalizar compra" | Itens no carrinho | 1. Clicar botão | Redireciona para checkout (futuro) |
| CRT-10 | Fechar sheet (overlay/ESC) | Sheet aberto | 1. Clicar overlay ou ESC | Sheet fecha, estado mantido |
| CRT-11 | Persistência (refresh) | Itens no carrinho | 1. F5 | Itens mantidos (localStorage) |

### 3.6 Wishlist

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| WSH-01 | Wishlist vazia | Usuário sem itens | 1. Acessar `/wishlist` | Estado vazio: ilustração + CTA "Explorar" |
| WSH-02 | Wishlist com itens (mock) | Dados mock | 1. Acessar `/wishlist` | Lista itens com: imagem, nome, preço, categoria |
| WSH-03 | Personalização da lista | - | 1. Preencher apelido, email, cor<br>2. Toggle promoções/exóticos | Valores salvos no estado local |
| WSH-04 | Barra de progresso | Itens na lista | 1. Ver % completude | Calculado: min(100, items/10 * 100) |
| WSH-05 | Compartilhar wishlist | Lista com apelido | 1. Clicar "Compartilhar" | Link copiado: `/wishlist/:nickname`, toast sucesso |
| WSH-06 | Adicionar item ao carrinho | Item na wishlist | 1. Clicar "Adicionar" no item | Toast, item vai para carrinho |
| WSH-07 | Remover item da wishlist | Item na wishlist | 1. Clicar trash no item | Item removido, toast, lista atualiza |
| WSH-08 | Comprar tudo | Itens na wishlist | 1. Clicar "Comprar tudo" | Toast "Em breve" (futuro: checkout) |
| WSH-09 | Responsividade | - | 1. Testar 320px, 768px, 1440px | Layout empilha cards mobile, side-by-side desktop |

### 3.7 Dashboard da Loja (Lojista)

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| DSH-01 | Acesso ao dashboard | Lojista logado com loja | 1. Acessar `/dashboard` | Stats cards, colecionáveis recentes, actions |
| DSH-02 | Stats cards corretos | Dados seedados | 1. Ver 4 cards | Colecionáveis, Tags, Pedidos, Receita |
| DSH-03 | Colecionáveis recentes | Produtos cadastrados | 1. Ver seção "Colecionáveis Recentes" | Grid até 4 itens com imagem, nome, preço, badge variantes |
| DSH-04 | Estado vazio (sem produtos) | Loja sem produtos | 1. Acessar `/dashboard` | Card "Nenhum colecionável ainda" + CTA criar |
| DSH-05 | Navegação sidebar | - | 1. Clicar itens do menu | Navega: Visão Geral, Colecionáveis, Tags, Configurações |
| DSH-06 | Sidebar colapsável | Desktop | 1. Clicar botão colapsar | Largura 20rem → 5rem, ícones apenas |
| DSH-07 | Sidebar mobile (drawer) | <1024px | 1. Clicar hamburger | Drawer abre/fecha, overlay fecha ao clicar |
| DSH-08 | Link "Ver Loja" | - | 1. Clicar no sidebar | Abre `/shop/:shopId` em nova aba |
| DSH-09 | Link "Admin" | - | 1. Clicar no sidebar | Abre `/admin` |
| DSH-10 | Logout do dashboard | - | 1. Clicar "Sair" no sidebar | Desloga, redireciona `/` |

#### 3.7.1 Gestão de Colecionáveis (CRUD)

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| COL-01 | Listar colecionáveis | Lojista com produtos | 1. Acessar `/dashboard/collectables` | Tabela: Produto, Variantes, Preço, Ações |
| COL-02 | Buscar na tabela | Produtos cadastrados | 1. Digitar no input busca | Filtro tempo real por nome/descrição |
| COL-03 | Criar novo | - | 1. Clicar "Novo Colecionável"<br>2. Preencher formulário<br>3. Salvar | Redireciona para edição ou lista, toast sucesso |
| COL-04 | Editar existente | Produto existente | 1. Clicar "Editar" no menu<br>2. Alterar campos<br>3. Salvar | Dados atualizados, toast sucesso |
| COL-05 | Excluir produto | Produto existente | 1. Clicar "Excluir" no menu<br>2. Confirmar | Produto removido, toast sucesso |
| COL-06 | Ver na loja | Produto publicado | 1. Clicar "Ver na loja" | Abre `/product/:id` em nova aba |
| COL-07 | Estados de loading | - | 1. Acessar página | Skeletons na tabela enquanto carrega |
| COL-08 | Paginação placeholder | >10 produtos | 1. Ver rodapé tabela | "Mostrando X de Y" + botão "Próxima" (disabled) |

#### 3.7.2 Gestão de Tags

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| TAG-01 | Listar tags | Tags cadastradas | 1. Acessar `/dashboard/tags` | Tabela/grid de tags |
| TAG-02 | Criar tag | - | 1. Clicar nova tag<br>2. Preencher nome, cor<br>3. Salvar | Tag criada, aparece na lista |
| TAG-03 | Editar tag | Tag existente | 1. Editar nome/cor<br>2. Salvar | Atualizada |
| TAG-04 | Excluir tag | Tag sem uso | 1. Excluir<br>2. Confirmar | Removida |
| TAG-05 | Excluir tag em uso | Tag vinculada a produtos | 1. Tentar excluir | Impedido ou aviso de dependência |

#### 3.7.3 Configurações da Loja

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| SET-01 | Editar nome da loja | - | 1. Acessar `/dashboard/settings`<br>2. Alterar nome<br>3. Salvar | Nome atualizado no header da vitrine |
| SET-02 | Upload banner | - | 1. Upload imagem banner<br>2. Salvar | Banner aparece na vitrine |
| SET-03 | Configurar frete | - | 1. Definir frete grátis acima de X<br>2. Salvar | Regra aplicada no carrinho |
| SET-04 | Dados bancários (futuro) | - | - | Placeholder/em construção |

### 3.8 Vitrine da Loja (Shop Storefront)

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| SHP-01 | Carregar vitrine | Loja existe | 1. Acessar `/shop/:shopId` | Banner, nome, descrição, meta (localização, membro desde) |
| SHP-02 | Loja inexistente | ID inválido | 1. Acessar `/shop/invalid` | Estado vazio: "Loja não encontrada" + link voltar |
| SHP-03 | Grid de produtos | Produtos cadastrados | 1. Ver seção produtos | Grid responsivo (1/2/3/4 colunas), cards consistentes |
| SHP-04 | Busca interna | Produtos na loja | 1. Digitar na busca da loja | Filtra produtos daquela loja |
| SHP-05 | Filtro por categoria (tabs) | Produtos com categorias | 1. Clicar tabs de categoria | Filtra por categoria selecionada |
| SHP-06 | Contador de resultados | - | 1. Ver "X produto(s) encontrado(s)" | Atualiza com busca/filtro |
| SHP-07 | Estado vazio (sem produtos) | Loja sem produtos | 1. Acessar vitrine | "Esta loja ainda não tem produtos" |
| SHP-08 | Estado vazio (busca sem resultado) | Busca sem match | 1. Buscar termo inexistente | "Nenhum produto encontrado" + botão limpar |
| SHP-09 | Botão "Carregar mais" | >12 produtos | 1. Clicar "Carregar mais" | Placeholder disabled (futuro: paginação) |
| SHP-10 | CTA "Quer vender aqui" | - | 1. Clicar botão | Redireciona `/shop/create` |
| SHP-11 | Botões Wishlist/Contatar | - | 1. Clicar Wishlist<br>2. Clicar Contatar | Navegam para rotas futuras `/shop/:id/wishlist`, `/shop/:id/contact` |

### 3.9 Páginas Auxiliares

| ID | Cenário | Pré-condição | Passos | Resultado Esperado |
|----|---------|--------------|--------|-------------------|
| AUX-01 | Landing Page (`/`) | - | 1. Acessar `/` | Hero, stats, features, how-it-works, categories, testimonials, CTA, newsletter, footer |
| AUX-02 | Login Page (`/login`) | - | 1. Acessar `/login` | Form email/senha, link registrar, link esqueci senha |
| AUX-03 | Register Page (`/cadastro`) | - | 1. Acessar `/cadastro` | Form nome, email, senha, confirmar, checkbox termos |
| AUX-04 | Criar Loja (`/shop/create`) | Usuário logado sem loja | 1. Acessar `/shop/create` | Form nome, descrição, banner upload, tags iniciais |
| AUX-05 | 404 / Rota inexistente | - | 1. Acessar `/rota-inexistente` | Página 404 amigável + link voltar (a implementar) |

---

## 4. Testes de Acessibilidade (a11y)

| ID | Critério | Ferramenta/Metodo |
|----|----------|-------------------|
| A11Y-01 | Contraste WCAG AA (4.5:1 texto normal, 3:1 large) | axe DevTools / Lighthouse |
| A11Y-02 | Navegação por teclado (Tab, Enter, Esc, Setas) | Teste manual |
| A11Y-03 | Foco visível (outline/ring) em todos interativos | Teste manual + axe |
| A11Y-04 | Labels em inputs, aria-labels em botões icon-only | axe / inspeção DOM |
| A11Y-05 | Heading hierarchy (h1 → h2 → h3) sem saltos | axe / inspeção |
| A11Y-06 | Landmarks: header, main, nav, footer, aside | axe |
| A11Y-07 | Imagens com alt descritivo (não "imagem") | axe / manual |
| A11Y-08 | Estados anunciados (loading, erro, sucesso) via aria-live | Manual + screen reader (NVDA/VoiceOver) |
| A11Y-09 | Modais/sheets: focus trap, ESC para fechar, aria-modal | Manual |
| A11Y-10 | Skip link (pular para conteúdo principal) | Manual (Tab primeiro foco) |

---

## 5. Testes de Performance

| ID | Métrica | Alvo | Ferramenta |
|----|---------|------|------------|
| PERF-01 | LCP (Largest Contentful Paint) | < 2.5s | Lighthouse / Web Vitals |
| PERF-02 | FID / INP (Interaction to Next Paint) | < 200ms | Lighthouse / Web Vitals |
| PERF-03 | CLS (Cumulative Layout Shift) | < 0.1 | Lighthouse |
| PERF-04 | TTI (Time to Interactive) | < 3.5s | Lighthouse |
| PERF-05 | Bundle size (JS gzipped) | < 200KB inicial | Vite build + brotli/gzip |
| PERF-06 | Imagens otimizadas (WebP/AVIF, sizes) | Sim | Lighthouse / manual |
| PERF-07 | Cache headers (static assets) | Cache-Control: immutable | DevTools Network |
| PERF-08 | Lazy loading imagens abaixo da dobra | Sim | Manual / Lighthouse |

---

## 6. Testes Cross-Browser / Device

| Navegador | Versão | Prioridade |
|-----------|--------|------------|
| Chrome | Latest + 1 anterior | P0 |
| Firefox | Latest + 1 anterior | P0 |
| Safari | Latest + 1 anterior (macOS/iOS) | P0 |
| Edge | Latest | P1 |

| Dispositivo | Viewport | Prioridade |
|-------------|----------|------------|
| Mobile | 320px - 480px | P0 |
| Tablet | 768px - 1024px | P0 |
| Desktop | 1280px - 1440px | P0 |
| Large Desktop | 1920px+ | P1 |

---

## 7. Testes de Integração (Backend)

| ID | Endpoint | Cenário | Validação |
|----|----------|---------|-----------|
| API-01 | `POST /auth/register` | Dados válidos | 201, user + token retornados |
| API-02 | `POST /auth/login` | Credenciais válidas | 200, token JWT |
| API-03 | `POST /auth/login` | Credenciais inválidas | 401, erro padronizado |
| API-04 | `GET /collectables` | Com query params (search, category, page) | 200, lista paginada |
| API-05 | `GET /collectables/:id` | ID válido | 200, produto completo |
| API-06 | `GET /collectables/:id` | ID inexistente | 404 |
| API-07 | `POST /collectables` (auth) | Lojista, dados válidos | 201, produto criado |
| API-08 | `PATCH /collectables/:id` (auth) | Owner, dados válidos | 200, atualizado |
| API-09 | `DELETE /collectables/:id` (auth) | Owner | 204 |
| API-10 | `GET /shops/:id` | Loja existe | 200, shop + banner |
| API-11 | `GET /shops/:id/collectables` | Com filtros | 200, lista filtrada |
| API-12 | `POST /cart` (auth/guest) | Adicionar item | 200/201, carrinho atualizado |
| API-13 | `GET /cart` | - | 200, itens + totais |
| API-14 | `PATCH /cart/:itemId` | Alterar qty | 200, subtotal recalculado |
| API-15 | `DELETE /cart/:itemId` | Remover item | 204 |

---

## 8. Casos de Borda & Erro

| ID | Cenário | Comportamento Esperado |
|----|---------|------------------------|
| EDG-01 | Rede offline | Toast "Sem conexão", retry automático ao voltar |
| EDG-02 | Timeout API (>10s) | Toast "Demorou demais", botão tentar novamente |
| EDG-03 | Erro 500 backend | Toast "Erro interno, tente mais tarde", log no Sentry |
| EDG-04 | Token expirado (401) | Refresh token automático → retry request → se falhar, logout + redirect login |
| EDG-05 | Imagem quebrada (404) | Fallback para placeholder (Sparkles) + alt text |
| EDG-06 | Dados malformados da API | Validação Zod/Yup → toast erro amigável, não crash |
| EDG-07 | Carrinho > 99 itens | Badge mostra "99+" |
| EDG-08 | Preço = 0 ou negativo | Impedido no backend, validação frontend |
| EDG-09 | Quantidade > estoque | Input clampado ao max, toast se tentar exceder |
| EDG-10 | Sessão expirada mid-flow | Redirect login com `returnTo` preservado |

---

## 9. Critérios de Aceite por Release

### Release 1.0 (MVP)
- [ ] Todas P0 passando (Autenticação, Catálogo, Carrinho, Dashboard, Layout)
- [ ] 0 bugs P0/P1 abertos
- [ ] Lighthouse Performance ≥ 90
- [ ] Lighthouse Accessibility ≥ 95
- [ ] Lighthouse Best Practices ≥ 90
- [ ] Cross-browser: Chrome, Firefox, Safari passing
- [ ] Responsivo: 320px, 768px, 1440px validados
- [ ] Testes E2E (Cypress/Playwright) cobrindo fluxos críticos:
  - Compra anônima → carrinho → checkout (mock)
  - Lojista: login → criar produto → ver na vitrine
  - Wishlist: adicionar → compartilhar → comprar

### Release 1.1 (Polish)
- [ ] P1 features: Wishlist completa, Tags, Configurações loja
- [ ] Animações/micro-interactions (Framer Motion)
- [ ] PWA: manifest, service worker, install prompt
- [ ] SEO: meta tags, sitemap, structured data (Product, Breadcrumb)

---

## 10. Execução & Relatórios

### 10.1 Automação
```bash
# Unit/Integration (Vitest)
pnpm test

# E2E (Playwright)
pnpm test:e2e

# Lighthouse CI
pnpm lhci

# Typecheck + Lint
pnpm check
```

### 10.2 Checklist Manual (Pre-deploy)
- [ ] Fluxo compra completa (guest + logged)
- [ ] Fluxo lojista completo (criar loja → produto → vitrine)
- [ ] Layout unificado em TODAS as rotas
- [ ] Header/Footer consistentes
- [ ] Rota `/colecao` redireciona ou funciona
- [ ] Tema light/dark persistente
- [ ] Carrinho persistente (localStorage)
- [ ] Acessibilidade básica (Tab, Screen reader spot-check)

### 10.3 Relatório de Bugs
Cada bug deve conter:
- ID único (BUG-XXX)
- Severidade (P0-P3)
- Passos para reproduzir
- Resultado atual vs esperado
- Browser/Device/OS
- Screenshot/vídeo
- Link para PR/fix

---

## 11. Rastreabilidade (Requisitos ↔ Testes)

| Requisito (PRODUCT.md) | Testes Relacionados |
|------------------------|---------------------|
| "Collectors complete purchases with high confidence" | CAT-01→PDP-05→CRT-02→CRT-09 |
| "Sellers list faster with structured templates" | COL-03, COL-04, TAG-02 |
| "Repeat visit rate exceeds generic marketplaces" | WSH-01→WSH-05, AUX-01 (newsletter) |
| "Variants, grades, print runs, collection membership are first-class fields" | COL-01 (variantes badge), PDP-01 (dados estruturados) |
| "Filtered search, collection completion tracking" | CAT-02, CAT-03, CAT-04, WSH-04 |

---

## 12. Próximos Passos

1. **Corrigir Layout Unificado** (LAY-01 a LAY-10) - Prioridade Imediata
2. **Corrigir Rota `/colecao`** (CAT-01, PDP-01) - Prioridade Imediata
3. **Implementar Testes E2E** com Playwright
4. **Configurar CI/CD** com gates de qualidade
5. **Documentar bugs conhecidos** no backlog

---

*Documento gerado em: 2026-11-30*
*Versão: 1.0*
*Responsável: QA/Design Engineering*