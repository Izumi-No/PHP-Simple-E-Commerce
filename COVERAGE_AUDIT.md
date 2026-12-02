# Auditoria de Cobertura — Frontend × Backend

> Data: 2026-12-01  
> Fonte da verdade: `backend/src/app/Routes/*.php` (53 rotas)  
> Verificação: `pnpm typecheck`, `pnpm exec vitest run`, `pnpm build` e `pnpm test:e2e` (Playwright/Chromium).

## Resumo

Após as correções, **todas as 53 rotas do backend têm representação no frontend** (cliente HTTP, hook e/ou tela). O fluxo E2E cobre autenticação, loja, coleções, tags, colecionáveis, variantes, impressões, carrinho, wishlist, painel admin e CRUD de produtos legados.

| Recurso | Rotas | Cobertura |
|---|---:|---|
| Auth | 5 | ✅ |
| Carrinho + Wishlist | 9 | ✅ |
| Colecionáveis | 5 | ✅ |
| Tags de colecionável | 3 | ✅ |
| Variantes | 5 | ✅ |
| Coleções | 5 | ✅ |
| Impressões | 6 | ✅ |
| Produtos (legado) | 5 | ✅ |
| Lojas | 9 | ✅ |
| Usuários | 1 | ✅ |
| **Total** | **53** | **✅** |

## Mapa rota → frontend

### Auth (`/auth/*`)

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `POST /auth/register` | `register` (via `registerAndVerify`) | `/cadastro` |
| `POST /auth/verify` | `verify` (via `registerAndVerify`) | `/cadastro` |
| `POST /auth/login` | `login` | `/login` |
| `POST /auth/logout` | `logout` | menu do usuário no header |
| `GET /auth/me` | `fetchMe` | `AuthProvider` |

### Carrinho e Wishlist (`/cart`, `/wishlist`)

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `GET /cart` | `fetchCart` | `CartProvider` + `CartSheet` |
| `POST /cart/items` | `addToCart` | produto/wishlist |
| `PUT /cart/items/{id}` | `updateCartItem` | `CartSheet` |
| `DELETE /cart/items/{id}` | `removeCartItem` | `CartSheet` |
| `DELETE /cart` | `clearCart` | `CartSheet` |
| `GET /wishlist` | `fetchWishlist` | `/wishlist` + produto |
| `POST /wishlist/items` | `addToWishlist` | produto |
| `PUT /wishlist/items/{id}` | `updateWishlistItem` | `/wishlist` |
| `DELETE /wishlist/items/{id}` | `removeWishlistItem` | `/wishlist` + produto |

### Colecionáveis, variantes e tags

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `GET /collectables` | `fetchCollectables` | dashboard, home, vitrine |
| `GET /collectables/{id}` | `fetchCollectableById` | `/product/:id`, edição |
| `POST /collectables` | `createCollectable` | `/dashboard/collectables/new` |
| `PUT /collectables/{id}` | `updateCollectable` | `/dashboard/collectables/:id/edit` |
| `DELETE /collectables/{id}` | `deleteCollectable` | lista de colecionáveis |
| `GET /collectables/{id}/tags` | `fetchCollectableTags` | edição do colecionável |
| `POST /collectables/{id}/tags` | `attachTagToCollectable` | edição do colecionável |
| `DELETE /collectables/{id}/tags/{tagId}` | `detachTagFromCollectable` | edição do colecionável |
| `GET /collectables/{id}/variants` | `fetchVariants` | `/dashboard/collectables/:id/variants` |
| `GET /collectable-variants/{id}` | `fetchVariantById` | camada de API |
| `POST /collectables/{id}/variants` | `createVariant` | página de variantes |
| `PUT /collectable-variants/{id}` | `updateVariant` | página de variantes |
| `DELETE /collectable-variants/{id}` | `deleteVariant` | página de variantes |

### Coleções

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `GET /collections` | `fetchCollections` | `/dashboard/collections` + select no formulário |
| `GET /collections/{id}` | `fetchCollectionById` | camada de API |
| `POST /collections` | `createCollection` | `/dashboard/collections` |
| `PUT /collections/{id}` | `updateCollection` | `/dashboard/collections` |
| `DELETE /collections/{id}` | `deleteCollection` | `/dashboard/collections` |

### Impressões

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `GET /impressions/recent` | `fetchRecentImpressions` | landing + home |
| `GET /collectables/{id}/impressions` | `fetchImpressions` | `/product/:id` |
| `GET /collectables/{id}/impressions/mine` | `fetchMyImpression` | `/product/:id` |
| `POST /collectables/{id}/impressions` | `createImpression` | `/product/:id` |
| `PUT /impressions/{id}` | `updateImpression` | `/product/:id` |
| `DELETE /impressions/{id}` | `deleteImpression` | `/product/:id` |

### Produtos (legado)

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `GET /products` | `fetchProducts` | `/admin/products` |
| `GET /products/{id}` | `fetchProductById` | camada de API |
| `POST /products` | `createProduct` | `/admin/products` |
| `PUT /products/{id}` | `updateProduct` | `/admin/products` |
| `DELETE /products/{id}` | `deleteProduct` | `/admin/products` |

### Lojas e usuários

| Rota | Cliente | Tela/fluxo |
|---|---|---|
| `GET /shops` | `fetchShops` | painel admin (aba Lojas) |
| `POST /shops` | `createShop` | `/shop/create` |
| `GET /shops/me` | `fetchMyShop` | `/dashboard/settings` |
| `GET /shops/{shopId}` | `fetchShopById` | `/shop/:shopId` |
| `PUT /shops/{shopId}` | `updateShop` | `/dashboard/settings` |
| `DELETE /shops/{shopId}` | `deleteShop` | `/dashboard/settings` |
| `GET /shops/{shopId}/tags` | `fetchShopTags` | `/dashboard/tags` + formulário |
| `POST /shops/{shopId}/tags` | `createTag` | `/dashboard/tags` |
| `DELETE /shops/{shopId}/tags/{tagId}` | `deleteTag` | `/dashboard/tags` |
| `GET /users` | `fetchUsers` | painel admin (aba Usuários) |

## Lacunas encontradas e corrigidas

1. **Variantes**: não havia API, hooks nem tela. Foram adicionados `fetchVariants`, `createVariant`, `updateVariant`, `deleteVariant`, hooks e a página `/dashboard/collectables/:id/variants` (link já existia no formulário, mas a rota não).
2. **Coleções**: nenhuma cobertura. Foram adicionados cliente HTTP, hooks, a página `/dashboard/collections` e um select real de coleção no formulário de colecionável (antes era um campo de UUID livre).
3. **Tags de colecionável**: anexar/desanexar existia no backend, mas não no frontend. Agora o formulário lista as tags da loja, marca as anexadas e sincroniza as diferenças ao salvar.
4. **Impressões**: `PUT`/`DELETE` existiam na API/hooks, mas não tinham UI. O detalhe do produto agora permite editar e excluir a própria impressão.
5. **Produtos legados**: existia só leitura. Foi criada a tela `/admin/products` com CRUD completo e link no painel admin.
6. **Lojas no admin**: a aba era um placeholder. Agora lista as lojas com link para a vitrine.
7. **Links mortos no admin**: ações de “Ver detalhes/Editar/Excluir” de usuário apontavam para rotas inexistentes (`/admin/users/:id`). Foram removidas, pois o backend só expõe `GET /users`.
8. **Criação de loja travava**: após criar a loja, o usuário permanecia no formulário até recarregar. Agora há `refresh()` do usuário e redirecionamento para `/dashboard`.
9. **Erro ao atualizar coleção**: o backend recebia `release_date` vazio e o PostgreSQL rejeitava (`invalid input syntax for type date`). O controller agora normaliza campos opcionais vazios para `null`.
10. **Produto exigia imagem válida**: a UI tratava a imagem como opcional, mas o backend rejeitava URL vazia. A validação/rotulação foi alinhada ao contrato.
11. **Carrinho invisível**: o painel da caixinha usava a classe `.open`, mas o Radix aplica `data-state="open"`; o painel ficava permanentemente fora da tela (`translateX(100%)`). A regra CSS passou a usar `[data-state="open"]`.

## Limitações conhecidas (não são lacunas de CRUD)

- **Sem conceito de admin/role**: `AdminRoute` só exige autenticação. Qualquer usuário logado acessa `/admin`; o backend também não distingue papéis.
- **Verificação de e-mail é simulada**: `registerAndVerify` chama `register` e `verify` em sequência; não existe envio/consumo real de token.
- **Coleções são globais**: o backend não associa coleções a uma loja; a tela mostra todas as coleções da plataforma.
- **Abas de categoria da vitrine**: derivam de `category`, que o backend não retorna. As tags são o mecanismo real de agrupamento/filtro disponível.
- **Sem checkout/pedidos**: o backend não possui entidade de pedido; o carrinho é o fim do fluxo.
- **Wishlist sem “limpar tudo”**: o backend não expõe essa rota.

## Verificação

```bash
cd frontend
pnpm typecheck
pnpm exec vitest run
pnpm build
pnpm test:e2e   # requer backend em http://localhost:8080
```

O teste Playwright (`frontend/e2e/doceiro.spec.ts`) cria um usuário e uma loja únicos, percorre o fluxo completo — incluindo atualização/remoção de itens do carrinho e da wishlist — e ao final exclui a loja criada. Produtos e registros temporários criados durante o teste também são removidos.
