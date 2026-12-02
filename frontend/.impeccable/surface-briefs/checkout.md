# Surface Brief: Checkout (Doceiro)

> **Mode:** Operate — the visitor came to pay. The page is a working checkout first; the cottagecore world lends type, palette, density, and one signature move, never layout or controls.
> **Scope:** `/checkout` — shipping (CEP → frete → endereço sugerido), customer + address form, order summary, PIX QR panel with polling, and the paid/expired states. Reached from the cart sheet's "Finalizar compra".

---

## Direction Contract

**THESIS:** Checkout is the prize counter at the arcade — a calm, single-column working screen where every field names its job and the one exciting thing on it is the QR code that finishes the task. No hero, no marketing copy between the visitor and the pay button; the world shows up as the soft cream ground, the rose primary, Lora-italic headings over Quicksand labels, and one signature move: the PIX QR presented like a prize ticket.

**OWN-WORLD:** Palette and type come from the committed tokens (DESIGN.md / `src/styles/index.css`): cream ground `oklch(0.978 0.018 85)`, card `oklch(0.993 0.008 88)`, rose primary `oklch(0.56 0.12 348)`, mint secondary `oklch(0.72 0.09 155)`, butter accent `oklch(0.84 0.065 65)`; Lora italic for display/headings, Quicksand for labels, inputs, buttons and data. Density: standard product density — one form section per card, 340px summary rail on desktop that stacks below on mobile. The signature move is the **PIX prize ticket**: white QR panel with a mint "Grátis" stamp on free shipping, a live countdown on the expiry, and a copy-and-paste field that turns into a success state the moment the payment lands.

**STORY:** Visitor opens the cart → "Finalizar compra" → checkout loads with their caixinha already summarised → types the CEP → freight options appear and the address fills itself from the CEP (only número/complemento left) → confirms name/CPF/celular → "Gerar QR Code PIX" → QR ticket + copia-e-cola + countdown, polled every 3s → payment confirmed in place, cart cleared, success state. Unauthenticated visitors get the gate state (login CTA), empty carts get the teaching empty state.

**FIRST VIEWPORT:** Heading "Finalizar compra ✿" + the two-step indicator (Entrega → Pagamento) at the top. Left column: Entrega card (CEP + "Calcular frete"), then Quem recebe, then Endereço (revealed for delivery methods), then Pagamento. Right rail: "Sua caixinha" summary — items with thumbnails, subtotal, frete (or mint "Grátis"), total in rose Lora italic, and the free-shipping progress hint. On mobile everything stacks with the summary last.

**FORM:** Incumbent world — Cottagecore-Kawaii (DESIGN.md, tokens in `src/styles/index.css`).

**FINISH:** every state ships: default, hover, focus, disabled, loading (skeleton on first load, button spinners on submit), error (inline field errors + submit banner naming the problem and the recovery), empty (empty caixinha), auth gate, PIX pending / paid / expired, and the dev-only "Simular pagamento" affordance. Copy is pt-BR and names the action ("Gerar QR Code PIX", "Calcular frete").

---

## Unresolved Decisions

- [ ] "Meus pedidos" page listing `GET /checkout` (API ready, no surface yet)
- [ ] Order tracking / status page after payment
- [ ] Card payment alongside PIX (AbacatePay supports it; currently PIX only)
