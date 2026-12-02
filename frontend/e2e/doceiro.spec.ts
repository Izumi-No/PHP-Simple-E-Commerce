import { expect, test } from "@playwright/test";

const run = Date.now();
const email = `e2e.${run}@doceiro.test`;
const password = "SenhaE2E123!";
const shopName = `Ateliê E2E ${run}`;
const updatedShopName = `Ateliê E2E Editado ${run}`;
const collectionName = `Coleção E2E ${run}`;
const tempCollectionName = `Coleção Temp ${run}`;
const editedCollectionName = `Coleção Editada ${run}`;
const tagName = `tag-e2e-${run}`;
const tempTagName = `tag-temp-${run}`;
const collectableName = `Colecionável E2E ${run}`;
const tempVariantName = `Variante Temp ${run}`;
const productName = `Produto E2E ${run}`;
const impressionText = `Impressão criada pelo teste E2E ${run}.`;
const editedImpressionText = `Impressão editada pelo teste E2E ${run}.`;

test("fluxo completo: auth, loja, coleções, tags, colecionáveis, variantes, impressões, carrinho, wishlist e admin", async ({
	page,
}) => {
	test.setTimeout(180_000);

	// ---------- Auth: registro + verificação ----------
	await page.goto("/cadastro");
	await page.locator("#email").fill(email);
	await page.locator("#password").fill(password);
	await page.locator("#confirmPassword").fill(password);
	await page.getByRole("button", { name: /Criar conta/ }).click();

	// ---------- Loja ----------
	await expect(page).toHaveURL(/\/shop\/create/, { timeout: 30_000 });
	await page.locator("#name").fill(shopName);
	await page.getByRole("button", { name: /Criar Loja/ }).click();

	await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });
	await expect(
		page.getByRole("heading", { name: "Painel da Loja" }),
	).toBeVisible();

	// ---------- Coleções: create, update, delete ----------
	await page.goto("/dashboard/collections");
	await expect(
		page.getByRole("heading", { name: "Coleções", exact: true }),
	).toBeVisible();

	await page.locator("#collection-name").fill(collectionName);
	await page.getByRole("button", { name: "Criar coleção" }).click();
	const collectionList = page.getByRole("list", { name: "Lista de coleções" });
	await expect(
		collectionList.getByText(collectionName, { exact: true }),
	).toBeVisible();

	await page.locator("#collection-name").fill(tempCollectionName);
	await page.getByRole("button", { name: "Criar coleção" }).click();
	const tempCollectionRow = collectionList.locator("li", {
		hasText: tempCollectionName,
	});
	await expect(tempCollectionRow).toBeVisible();

	await tempCollectionRow.getByRole("button", { name: /Editar/ }).click();
	await page.locator("#collection-name").fill(editedCollectionName);
	await page.getByRole("button", { name: "Salvar alterações" }).click();
	await expect(
		collectionList.getByText(editedCollectionName, { exact: true }),
	).toBeVisible();

	const editedCollectionRow = collectionList.locator("li", {
		hasText: editedCollectionName,
	});
	page.once("dialog", (dialog) => dialog.accept());
	await editedCollectionRow.getByRole("button", { name: /Excluir/ }).click();
	await expect(editedCollectionRow).toHaveCount(0);

	// ---------- Tags: create + delete ----------
	await page.goto("/dashboard/tags");
	await page.getByLabel("Nome da tag").fill(tagName);
	await page.getByRole("button", { name: "Adicionar" }).click();
	await expect(page.getByText(tagName, { exact: true })).toBeVisible();

	await page.getByLabel("Nome da tag").fill(tempTagName);
	await page.getByRole("button", { name: "Adicionar" }).click();
	const tempTag = page.getByText(tempTagName, { exact: true });
	await expect(tempTag).toBeVisible();

	page.once("dialog", (dialog) => dialog.accept());
	await page
		.getByRole("button", { name: `Excluir tag ${tempTagName}` })
		.click();
	await expect(page.getByText(tempTagName, { exact: true })).toHaveCount(0);

	// ---------- Colecionável: create com coleção + tag ----------
	await page.goto("/dashboard/collectables/new");
	await page.locator("#name").fill(collectableName);
	await page
		.locator("#description")
		.fill("Colecionável criado pelo teste E2E para validar a integração.");
	await page.locator("#price").fill("199.90");
	await page.locator("#collection_id").selectOption({ label: collectionName });
	await page
		.getByRole("group", { name: "Tags do colecionável" })
		.getByRole("button", { name: tagName })
		.click();
	await page.getByRole("button", { name: /Publicar/ }).click();

	await expect(page).toHaveURL(/\/dashboard\/collectables\/[^/]+\/variants/, {
		timeout: 30_000,
	});
	const collectableId = page
		.url()
		.match(/collectables\/([^/]+)\/variants/)?.[1];
	expect(collectableId).toBeTruthy();

	// ---------- Variantes: create, update, delete ----------
	await expect(
		page.getByRole("heading", { name: "Variantes", exact: true }),
	).toBeVisible();

	await page.locator("#variant-name").fill("Regular");
	await page.locator("#variant-condition").selectOption("Mint");
	await page.locator("#variant-quantity").fill("4");
	await page.locator("#variant-price").fill("210");
	await page.getByRole("button", { name: "Criar variante" }).click();
	const variantList = page.getByRole("list", { name: "Lista de variantes" });
	await expect(variantList.getByText("Regular", { exact: true })).toBeVisible();

	await page.locator("#variant-name").fill(tempVariantName);
	await page.locator("#variant-condition").selectOption("Good");
	await page.locator("#variant-quantity").fill("1");
	await page.getByRole("button", { name: "Criar variante" }).click();
	const tempVariantRow = variantList.locator("li", {
		hasText: tempVariantName,
	});
	await expect(tempVariantRow).toBeVisible();

	await tempVariantRow.getByRole("button", { name: /Editar/ }).click();
	await page.locator("#variant-quantity").fill("2");
	await page.getByRole("button", { name: "Salvar alterações" }).click();
	await expect(
		variantList
			.locator("li", { hasText: tempVariantName })
			.getByText("2 em estoque"),
	).toBeVisible();

	const editedVariantRow = variantList.locator("li", {
		hasText: tempVariantName,
	});
	page.once("dialog", (dialog) => dialog.accept());
	await editedVariantRow.getByRole("button", { name: /Excluir/ }).click();
	await expect(editedVariantRow).toHaveCount(0);

	// ---------- Colecionável: editar e desanexar tag ----------
	await page.goto(`/dashboard/collectables/${collectableId}/edit`);
	const tagToggle = page
		.getByRole("group", { name: "Tags do colecionável" })
		.getByRole("button", { name: tagName });
	await expect(tagToggle).toHaveAttribute("aria-pressed", "true");
	await tagToggle.click();
	await page.getByRole("button", { name: "Salvar Alterações" }).click();
	await expect(page.getByText("Atualizado!", { exact: true })).toBeVisible();

	const tagsResponse = await page.request.get(
		`http://localhost:8080/collectables/${collectableId}/tags`,
	);
	const tagsPayload = await tagsResponse.json();
	expect(tagsPayload.data).toHaveLength(0);

	// ---------- Vitrine: wishlist, carrinho e impressões ----------
	await page.goto(`/product/${collectableId}`);
	await expect(
		page.getByRole("heading", { name: collectableName }),
	).toBeVisible();

	await page.getByRole("button", { name: "Wishlist" }).click();
	await expect(page.getByRole("button", { name: "Na wishlist" })).toBeVisible();

	await page.getByRole("button", { name: /Adicionar .* ao carrinho/ }).click();
	await expect(
		page.getByRole("button", { name: "Carrinho com 1 itens" }),
	).toBeVisible();

	await page.locator('[role="radiogroup"] button').nth(4).click();
	await page.getByLabel("Conteúdo da impressão").fill(impressionText);
	await page.getByRole("button", { name: "Publicar impressão" }).click();
	await expect(
		page.getByText("Você já avaliou este colecionável."),
	).toBeVisible();
	await expect(page.getByText(impressionText).first()).toBeVisible();

	await page.getByRole("button", { name: "Editar", exact: true }).click();
	await page.getByLabel("Conteúdo da impressão").fill(editedImpressionText);
	await page.getByRole("button", { name: "Salvar", exact: true }).click();
	await expect(page.getByText(editedImpressionText).first()).toBeVisible();

	page.once("dialog", (dialog) => dialog.accept());
	await page
		.getByRole("button", { name: /Excluir/ })
		.first()
		.click();
	await expect(
		page.getByRole("button", { name: "Publicar impressão" }),
	).toBeVisible();

	// ---------- Carrinho: update e remove ----------
	await page.getByRole("button", { name: "Carrinho com 1 itens" }).click();
	const cartSheet = page.getByRole("dialog", { name: /Sua caixinha/ });
	await expect(cartSheet).toBeVisible();
	const increaseCartQuantity = cartSheet.getByRole("button", {
		name: "Aumentar quantidade",
	});
	await increaseCartQuantity.scrollIntoViewIfNeeded();
	await increaseCartQuantity.click();
	await expect(
		cartSheet.getByRole("spinbutton", {
			name: `Quantidade de ${collectableName}`,
		}),
	).toHaveValue("2");
	await cartSheet
		.getByRole("button", { name: `Remover ${collectableName} do carrinho` })
		.click();
	await expect(
		cartSheet.getByRole("heading", { name: "Sua caixinha está vazia" }),
	).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(cartSheet).toBeHidden();

	// ---------- Wishlist: update e remove ----------
	await page.goto("/wishlist");
	await expect(page.getByText(collectableName, { exact: true })).toBeVisible();
	await page
		.getByRole("group", { name: `Quantidade de ${collectableName}` })
		.getByRole("button", { name: "Aumentar quantidade" })
		.click();
	await expect(
		page
			.getByRole("group", { name: `Quantidade de ${collectableName}` })
			.getByRole("spinbutton"),
	).toHaveValue("2");
	await page
		.getByRole("button", { name: `Remover ${collectableName} da wishlist` })
		.click();
	await expect(page.getByText("Sua wishlist está vazia ✿")).toBeVisible();

	// ---------- Configurações da loja: update ----------
	await page.goto("/dashboard/settings");
	await expect(
		page.getByRole("heading", { name: "Configurações da Loja" }),
	).toBeVisible();
	await page.locator("#name").fill(updatedShopName);
	await page.getByRole("button", { name: "Salvar Alterações" }).click();
	await expect(
		page.getByText("Configurações atualizadas", { exact: true }),
	).toBeVisible();

	// ---------- Admin: lojas + produtos legados ----------
	await page.goto("/admin");
	await expect(
		page.getByRole("heading", { name: "Painel Administrativo" }),
	).toBeVisible();
	await page.getByRole("tab", { name: "Lojas" }).click();
	await expect(page.getByText(updatedShopName, { exact: true })).toBeVisible();

	await page.goto("/admin/products");
	await expect(
		page.getByRole("heading", { name: "Produtos (legado)" }),
	).toBeVisible();
	await page.locator("#product-name").fill(productName);
	await page.locator("#product-price").fill("49.90");
	await page.locator("#product-quantity").fill("7");
	await page
		.locator("#product-image")
		.fill(`https://picsum.photos/seed/${run}/400/400`);
	await page
		.locator("#product-description")
		.fill("Produto legado criado pelo teste E2E.");
	await page.getByRole("button", { name: "Criar produto" }).click();
	const productList = page.getByRole("list", { name: "Lista de produtos" });
	const productRow = productList.locator("li", { hasText: productName });
	await expect(productRow).toBeVisible();

	page.once("dialog", (dialog) => dialog.accept());
	await productRow.getByRole("button", { name: /Excluir/ }).click();
	await expect(productRow).toHaveCount(0);

	// ---------- Configurações da loja: delete ----------
	await page.goto("/dashboard/settings");
	await page.getByRole("button", { name: "Excluir Loja" }).click();
	await page.getByRole("button", { name: "Confirmar Exclusão" }).click();
	await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
});
