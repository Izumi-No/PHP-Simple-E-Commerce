import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:8080";

test("screenshot do checkout para revisão visual", async ({ page }) => {
	test.setTimeout(120_000);

	const run = Date.now();
	const email = `shot.${run}@doceiro.test`;
	const password = "SenhaE2E123!";

	await page.request.post(`${API_URL}/auth/register`, {
		data: { email, password },
	});
	await page.request.post(`${API_URL}/auth/verify`, {
		data: { email, password },
	});

	const collectables = (
		await (await page.request.get(`${API_URL}/collectables`)).json()
	).data as Array<{ id: string }>;

	await page.request.post(`${API_URL}/cart/items`, {
		data: { collectable_id: collectables[0].id, quantity: 1 },
	});

	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto("/checkout");
	await expect(
		page.getByRole("heading", { name: /Finalizar compra/ }),
	).toBeVisible();

	await page.getByLabel("CEP de destino").fill("01310-100");
	await page.getByRole("button", { name: "Calcular frete" }).click();
	await expect(page.getByRole("radio", { name: /Entrega fofa/ })).toBeChecked();

	await page.getByLabel("Nome completo").fill("Maria Silva");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("CPF").fill("529.982.247-25");
	await page.getByLabel("Celular").fill("(11) 99999-9999");
	await page.getByLabel("Número").fill("1000");

	await page.screenshot({
		path: "/tmp/opencode/checkout-desktop-form.png",
		fullPage: true,
	});

	await page.getByRole("button", { name: "Gerar QR Code PIX" }).click();
	await expect(
		page.getByRole("heading", { name: /Pague com PIX para concluir/ }),
	).toBeVisible({ timeout: 30_000 });
	await page.screenshot({
		path: "/tmp/opencode/checkout-desktop-pix.png",
		fullPage: true,
	});

	// estado pago
	await page.getByRole("button", { name: /Simular pagamento/ }).click();
	await expect(
		page.getByRole("heading", { name: /Pagamento confirmado/ }),
	).toBeVisible({ timeout: 30_000 });
	await page.screenshot({
		path: "/tmp/opencode/checkout-desktop-paid.png",
		fullPage: true,
	});

	// mobile
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/checkout");
	await expect(
		page.getByRole("heading", { name: /Finalizar compra/ }),
	).toBeVisible();
	await page.screenshot({
		path: "/tmp/opencode/checkout-mobile.png",
		fullPage: true,
	});
});
