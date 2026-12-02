# Deploy — Doceiro (Render + Neon + AbacatePay sandbox)

Blueprint pronto em [`render.yaml`](./render.yaml). Ele cria:

| Serviço | Tipo | O que sobe |
|---|---|---|
| `doceiro-backend` | web (Docker) | API PHP 8.5 + nginx + php-fpm, na porta `$PORT` do Render |
| `doceiro-frontend` | static site | build do Vite publicado em `frontend/dist`, com fallback SPA |

O banco é o **Neon** (externo ao Render), e os pagamentos usam a **chave sandbox** da AbacatePay para a apresentação.

---

## 1. Banco de produção (Neon)

Você já tem a instância. A `DATABASE_URL` de produção é:

```
postgresql://neondb_owner:<SENHA>@ep-wild-mud-bdzmfoyv-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

O backend já trata o `?sslmode=require` (gera `sslmode=require` no DSN do PDO e exporta `PGSSLMODE` para o Phinx) — **não** é preciso mexer em código.

### Aplicar as migrations no banco novo

```bash
cd backend
DATABASE_URL='postgresql://neondb_owner:<SENHA>@ep-wild-mud-bdzmfoyv-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require' \
  ./vendor/bin/phinx migrate -c phinx.php -e production
```

> No Render isso acontece sozinho: o `entrypoint.sh` roda `phinx migrate` a cada boot (Phinx é idempotente). Para popular dados de demonstração:

```bash
DATABASE_URL='...' php seed.php          # seed normal
DATABASE_URL='...' php seed.php --fresh  # limpa e recria (cuidado em produção)
```

Verifique:

```bash
DATABASE_URL='...' ./vendor/bin/phinx status -c phinx.php -e production
```

---

## 2. Subir no Render

1. GitHub → Render → **New → Blueprint** → selecione este repositório.
2. O Render lê o `render.yaml` e pede os valores dos segredos marcados com `sync: false`. Cole:

   | Chave | Valor |
   |---|---|
| `DATABASE_URL` | a string do Neon acima (com senha) |
| `ABACATE_PAY_API_KEY` | **sandbox:** `abc_dev_RLqspEqzGJZk0EqPNZQnkCcd` |
| `ABACATE_PAY_WEBHOOK_SECRET` | o secret configurado no dashboard da AbacatePay (webhooks) |
| `CORS_ALLOWED_ORIGINS` | `https://doceiro-frontend.onrender.com` (a URL final do serviço estático) |

3. Aguarde o build. O serviço web faz health check em `/openapi.json` (também útil pra demo: `/docs` abre o Swagger).
4. URLs finais:
   - API: `https://doceiro-backend.onrender.com`
   - Frontend: `https://doceiro-frontend.onrender.com` (o `VITE_API_URL` é injetado no build via `fromService`, apontando para o host do backend; `src/lib/api.ts` adiciona `https://` quando vem só o host)

### Notas

- `plan: starter` mantém o backend sempre acordado (o plano `free` dorme após 15 min — ruim para webhook e para a demo ao vivo).
- `ABACATE_PAY_DEV_MODE=true` deixa disponível `POST /checkout/{id}/simulate-payment`, que o botão "Simular pagamento" do checkout usa no modo dev do Vite. **Em produção real**, troque a chave pela de produção e ponha `ABACATE_PAY_DEV_MODE=false`.
- Cookies de sessão saem com `Secure` (o `APP_ENV=production` + `X-Forwarded-Proto` são respeitados pelo `AuthController`).

---

## 3. Webhook da AbacatePay

No dashboard da AbacatePay (ambiente sandbox, para a apresentação), cadastre:

- **URL:** `https://doceiro-backend.onrender.com/webhooks/abacatepay`
- **Secret:** o mesmo valor de `ABACATE_PAY_WEBHOOK_SECRET` no Render

O backend valida a assinatura HMAC-SHA256 (base64 do raw body, header `x-webhook-signature`) e trata `billing.paid`, `transparent.completed` e `checkout.completed` — idempotente: marca o pedido como `paid` e limpa o carrinho. O frontend também faz polling em `GET /checkout/{id}` a cada 3s, então a confirmação aparece mesmo sem webhook.

---

## 4. Fluxo de demo (apresentação)

1. Abra o frontend → faça login → adicione uma peça ao carrinho → **Finalizar compra**.
2. Digite um CEP (ex.: `01310-100`) → **Calcular frete**: o backend consulta o ViaCEP e devolve o endereço preenchido (sobram número/complemento), além das 3 opções de frete (retirada grátis, PAC, expresso; frete grátis acima de R$ 199 no PAC).
3. Preencha os dados → **Gerar QR Code PIX** → QR + copia-e-cola + countdown.
4. No modo dev do Vite aparece o botão **Simular pagamento** (usa a chave sandbox) → o pedido vira `paid` na hora e o carrinho esvazia. No sandbox da AbacatePay também dá para simular pelo dashboard.

---

## 5. Variáveis de ambiente (referência)

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Postgres (Neon em produção). Aceita `?sslmode=require`. |
| `ABACATE_PAY_API_KEY` | Chave da AbacatePay (sandbox `abc_dev_...` define o ambiente dev). |
| `ABACATE_PAY_BASE_URL` | Default `https://api.abacatepay.com/v2`. |
| `ABACATE_PAY_WEBHOOK_SECRET` | HMAC do webhook. |
| `ABACATE_PAY_DEV_MODE` | `true` habilita a simulação de pagamento. |
| `SHIPPING_FREE_THRESHOLD` | Limite do frete grátis (default `199`). |
| `CORS_ALLOWED_ORIGINS` | Origens liberadas com cookie, separadas por vírgula. |
| `APP_ENV` / `COOKIE_SECURE` | Forçam cookie `Secure` atrás de proxy. |
| `RUN_MIGRATIONS` | `false` desliga o `phinx migrate` no boot do container. |
| `CEP_LOOKUP_BASE_URL` | Provedor de CEP (default ViaCEP). |

## 6. Rodando local (docker compose)

```bash
just dev          # sobe postgres + redis + backend (:8080) + frontend (:3000)
just backend-migrate
```

O `compose.yml` repassa `ABACATE_PAY_API_KEY`, `ABACATE_PAY_DEV_MODE` etc. do `.env` da raiz (gitignored) para o container do backend.
