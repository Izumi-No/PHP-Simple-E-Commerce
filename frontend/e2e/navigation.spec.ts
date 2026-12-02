import { expect, test } from "@playwright/test";

test.describe("navegação pública", () => {
	test("catálogo lista lojas e produtos clicáveis", async ({ page }) => {
		await page.goto("/colecionaveis");
		await expect(
			page.getByRole("heading", { name: "Colecionáveis", exact: true }),
		).toBeVisible();

		// há lojas linkadas e produtos linkados
		const shopLinks = page.locator("a[href^='/shop/']");
		const productLinks = page.locator("a[href^='/product/']");
		await expect(shopLinks.first()).toBeVisible();
		await expect(productLinks.first()).toBeVisible();

		// clicar em um produto abre a página de detalhe
		const firstProduct = productLinks.first();
		await firstProduct.click();
		await expect(page).toHaveURL(/\/product\/[^/]+$/);
		await expect(page.locator("h1").first()).toBeVisible();
	});

	test("vitrine da loja lista produtos e clicar no card abre o detalhe", async ({
		page,
	}) => {
		// pega uma loja com produtos via API
		const shopsRes = await page.request.get("http://localhost:8080/shops");
		const shops = (await shopsRes.json()).data;
		const allRes = await page.request.get("http://localhost:8080/collectables");
		const all = (await allRes.json()).data;
		const countByShop = new Map<string, number>();
		for (const c of all) countByShop.set(c.shop_id, (countByShop.get(c.shop_id) ?? 0) + 1);
		const best = [...countByShop.entries()].sort((a, b) => b[1] - a[1])[0];
		expect(best).toBeTruthy();
		const shop = shops.find((s: { id: string }) => s.id === best[0]);

		await page.goto(`/shop/${best[0]}`);
		await expect(page.getByRole("heading", { name: shop.name })).toBeVisible();

		const productLinks = page.locator("a[href^='/product/']");
		await expect(productLinks.first()).toBeVisible();

		await productLinks.first().click();
		await expect(page).toHaveURL(/\/product\/[^/]+$/);
	});

	test("âncoras da landing rolam até a seção", async ({ page }) => {
		await page.goto("/");
		await page.waitForLoadState("domcontentloaded");
		await page.waitForTimeout(1500);

		await page
			.getByRole("navigation", { name: "Navegação rápida da página" })
			.getByRole("link", { name: "Lojas" })
			.click();
		await expect(page).toHaveURL(/#lojas$/);
		await page.waitForTimeout(1000);
		const scrollY = await page.evaluate(() => window.scrollY);
		expect(scrollY).toBeGreaterThan(0);
	});

	test("rota inexistente mostra página não encontrada", async ({ page }) => {
		await page.goto("/pagina-que-nao-existe");
		await expect(
			page.getByRole("heading", { name: "Página não encontrada" }),
		).toBeVisible();
		await page.getByRole("link", { name: "Ver colecionáveis" }).click();
		await expect(page).toHaveURL(/\/colecionaveis$/);
	});
});
