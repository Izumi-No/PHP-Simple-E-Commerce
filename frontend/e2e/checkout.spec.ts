import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:8080";

test.describe("checkout com AbacatePay", () => {
	test("calcula frete, gera o QR PIX e confirma o pagamento", async ({
		page,
	}) => {
		test.setTimeout(120_000);

		const run = Date.now();
		const email = `checkout.${run}@doceiro.test`;
		const password = "SenhaE2E123!";

		// ---------- Sessão anônima pede o checkout ----------
		await page.goto("/checkout");
		await expect(
			page.getByRole("heading", { name: /Entre para finalizar/ }),
		).toBeVisible();

		// ---------- Auth ----------
		await page.request.post(`${API_URL}/auth/register`, {
			data: { email, password },
		});
		await page.request.post(`${API_URL}/auth/verify`, {
			data: { email, password },
		});

		// ---------- Carrinho com uma peça ----------
		const collectablesResponse = await page.request.get(
			`${API_URL}/collectables`,
		);
		const collectables = (await collectablesResponse.json()).data as Array<{
			id: string;
			name: string;
			price: number;
		}>;
		const collectable = collectables[0];
		expect(collectable).toBeTruthy();

		await page.request.post(`${API_URL}/cart/items`, {
			data: { collectable_id: collectable.id, quantity: 1 },
		});

		// ---------- Página de checkout ----------
		await page.goto("/checkout");
		await expect(
			page.getByRole("heading", { name: /Finalizar compra/ }),
		).toBeVisible();
		await expect(page.getByText(collectable.name).first()).toBeVisible();

		// ---------- Frete ----------
		await page.getByLabel("CEP de destino").fill("01310-100");
		await page.getByRole("button", { name: "Calcular frete" }).click();

		await expect(
			page.getByRole("radio", { name: /Entrega fofa/ }),
		).toBeChecked();
		await expect(
			page.getByRole("radio", { name: /Entrega rapidinha/ }),
		).toBeVisible();
		await expect(
			page.getByRole("radio", { name: /Retirada na lojinha/ }),
		).toBeVisible();

		// ---------- Endereço preenchido pelo CEP ----------
		await expect(page.getByLabel("Rua")).toHaveValue(/Paulista/);
		await expect(page.getByLabel("Bairro")).toHaveValue("Bela Vista");
		await expect(page.getByLabel("Cidade")).toHaveValue("São Paulo");
		await expect(page.getByLabel("UF")).toHaveValue("SP");
		await expect(page.getByLabel("Número")).toHaveValue("");

		// ---------- Dados do cliente ----------
		await page.getByLabel("Nome completo").fill("Maria Silva");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("CPF").fill("529.982.247-25");
		await page.getByLabel("Celular").fill("(11) 99999-9999");

		// ---------- Endereço (número continua para a pessoa preencher) ----------
		await page.getByLabel("Número").fill("1000");

		// ---------- Geração do QR PIX ----------
		await page.getByRole("button", { name: "Gerar QR Code PIX" }).click();

		await expect(
			page.getByRole("heading", { name: /Pague com PIX para concluir/ }),
		).toBeVisible({ timeout: 30_000 });
		await expect(
			page.getByRole("img", { name: /QR Code PIX/ }),
		).toBeVisible();
		await expect(page.getByText("PIX copia e cola")).toBeVisible();

		// ---------- Pagamento (ambiente de teste) ----------
		await page
			.getByRole("button", { name: /Simular pagamento/ })
			.click();

		await expect(
			page.getByRole("heading", { name: /Pagamento confirmado/ }),
		).toBeVisible({ timeout: 30_000 });

		// ---------- Carrinho limpo após o pagamento ----------
		const cartResponse = await page.request.get(`${API_URL}/cart`);
		const cart = (await cartResponse.json()).data as {
			items: unknown[];
		};
		expect(cart.items).toHaveLength(0);
	});

	test("carrinho vazio ensina o caminho da volta", async ({ page }) => {
		const run = Date.now();
		const email = `checkout.vazio.${run}@doceiro.test`;
		const password = "SenhaE2E123!";

		await page.request.post(`${API_URL}/auth/register`, {
			data: { email, password },
		});
		await page.request.post(`${API_URL}/auth/verify`, {
			data: { email, password },
		});

		await page.goto("/checkout");

		await expect(
			page.getByRole("heading", { name: "Sua caixinha está vazia" }),
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Explorar a coleção" }),
		).toBeVisible();
	});
});
