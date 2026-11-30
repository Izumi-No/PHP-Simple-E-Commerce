"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollectables } from "@/hooks/use-collectables";
import { useShops } from "@/hooks/use-shops";
import type { CollectableListItem, Shop } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { ArrowUpRight, Package, Sparkles, Store } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";

const FEATURED_SHOPS = 3;
const PRODUCTS_PER_SHOP = 4;

interface ShopWindow {
	shop: Shop;
	products: CollectableListItem[];
}

function groupProductsByShop(
	shops: Shop[],
	products: CollectableListItem[],
): ShopWindow[] {
	const productsByShop = new Map<string, CollectableListItem[]>();

	for (const product of products) {
		const shelf = productsByShop.get(product.shopId);
		if (shelf) {
			shelf.push(product);
		} else {
			productsByShop.set(product.shopId, [product]);
		}
	}

	return shops
		.map((shop) => ({
			shop,
			products: productsByShop.get(shop.id) ?? [],
		}))
		.sort((a, b) => {
			const byProductCount = b.products.length - a.products.length;
			return byProductCount !== 0
				? byProductCount
				: a.shop.name.localeCompare(b.shop.name, "pt-BR");
		});
}

function ShopMonogram({ name }: { name: string }) {
	return (
		<span
			className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border/70 bg-muted font-display text-2xl font-semibold italic text-foreground"
			aria-hidden="true"
		>
			{name.trim().charAt(0).toUpperCase() || "✿"}
		</span>
	);
}

function ProductShelfItem({ product }: { product: CollectableListItem }) {
	return (
		<Link
			to={`/product/${product.id}`}
			className="group/item w-36 shrink-0 snap-start sm:w-40 lg:w-36 xl:w-auto xl:min-w-0 xl:flex-1"
		>
			<div className="aspect-square overflow-hidden rounded-[calc(var(--radius)-4px)] border border-border/50 bg-muted">
				{product.image ? (
					<img
						src={product.image}
						alt={product.name}
						loading="lazy"
						decoding="async"
						className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/item:scale-105"
					/>
				) : (
					<div className="grid h-full w-full place-items-center text-muted-foreground/35">
						<Package className="h-8 w-8" strokeWidth={1.5} aria-hidden="true" />
					</div>
				)}
			</div>
			<p className="mt-3 line-clamp-1 text-sm font-medium text-foreground">
				{product.name}
			</p>
			<p className="mt-0.5 text-sm font-semibold text-foreground/80">
				{formatCurrency(product.price)}
			</p>
		</Link>
	);
}

function ShopWindowCard({ shop, products }: ShopWindow) {
	const productLabel = products.length === 1 ? "peça" : "peças";

	return (
		<article className="group overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-hover)]">
			<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col justify-between gap-8 border-b border-border/60 bg-muted/40 p-6 lg:border-b-0 lg:border-r lg:p-8">
					<div>
						<ShopMonogram name={shop.name} />
						<h3 className="mt-5 font-display text-2xl font-semibold italic leading-tight text-foreground">
							{shop.name}
						</h3>
						<p className="mt-2 text-sm text-muted-foreground">
							{products.length} {productLabel} na vitrine
						</p>
					</div>

					<Link
						to={`/shop/${shop.id}`}
						className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-foreground"
					>
						Visitar vitrine
						<ArrowUpRight
							className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
							aria-hidden="true"
						/>
					</Link>
				</div>

				<div className="min-w-0 p-4 sm:p-6">
					<div
						className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
						aria-label={`Peças da loja ${shop.name}`}
					>
						{products.slice(0, PRODUCTS_PER_SHOP).map((product) => (
							<ProductShelfItem key={product.id} product={product} />
						))}
					</div>
				</div>
			</div>
		</article>
	);
}

const SKELETON_ROWS = ["first", "second"];
const SKELETON_PRODUCTS = ["first", "second", "third"];

function StorefrontSkeleton() {
	return (
		<div
			className="space-y-6"
			aria-busy="true"
			aria-label="Carregando lojas e produtos"
		>
			{SKELETON_ROWS.map((row) => (
				<div
					key={row}
					className="overflow-hidden rounded-[var(--radius)] border border-border bg-card"
				>
					<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
						<div className="min-w-0 space-y-4 border-b border-border/60 bg-muted/30 p-6 lg:border-b-0 lg:border-r lg:p-8">
							<Skeleton className="h-11 w-11 rounded-full" />
							<Skeleton className="h-7 w-3/4" />
							<Skeleton className="h-4 w-1/2" />
							<Skeleton className="h-4 w-28" />
						</div>
						<div className="flex min-w-0 gap-4 overflow-hidden p-4 sm:p-6">
							{SKELETON_PRODUCTS.map((product) => (
								<div
									key={product}
									className="w-36 shrink-0 space-y-3 sm:w-40 lg:w-36 xl:w-auto xl:min-w-0 xl:flex-1"
								>
									<Skeleton className="aspect-square w-full" />
									<Skeleton className="h-4 w-4/5" />
									<Skeleton className="h-4 w-1/2" />
								</div>
							))}
						</div>
					</div>
				</div>
			))}
		</div>
	);
}

export function StorefrontShowcase() {
	const shopsQuery = useShops();
	const productsQuery = useCollectables();

	const shops = shopsQuery.data ?? [];
	const products = productsQuery.data ?? [];

	const windows = useMemo(
		() => groupProductsByShop(shops, products),
		[shops, products],
	);

	const featured = windows
		.filter((window) => window.products.length > 0)
		.slice(0, FEATURED_SHOPS);
	const featuredIds = new Set(featured.map((window) => window.shop.id));
	const otherShops = windows.filter(
		(window) => !featuredIds.has(window.shop.id),
	);

	const isLoading = shopsQuery.isLoading || productsQuery.isLoading;
	const isError =
		(shopsQuery.isError && shops.length === 0) ||
		(productsQuery.isError && products.length === 0);

	const handleRetry = () => {
		void shopsQuery.refetch();
		void productsQuery.refetch();
	};

	return (
		<section
			id="lojas"
			className="relative scroll-mt-32 overflow-hidden bg-background py-20 lg:py-28"
			aria-labelledby="stores-heading"
		>
			<div
				className="pointer-events-none absolute inset-0 overflow-hidden"
				aria-hidden="true"
			>
				<div className="absolute left-1/2 top-0 h-72 w-[48rem] -translate-x-1/2 rounded-full bg-secondary/5 blur-3xl" />
			</div>

			<div className="container relative mx-auto px-4">
				<div className="mb-10 grid gap-6 lg:mb-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
					<div className="max-w-2xl">
						<h2
							id="stores-heading"
							className="font-display text-3xl font-semibold italic leading-tight text-foreground sm:text-4xl lg:text-5xl"
						>
							As vitrines estão <span className="text-primary">abertas</span>
						</h2>
						<p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
							Conheça as lojas do Doceiro e as peças que elas estão mostrando
							agora. Cada vitrine é um ateliê aberto para você espiar.
						</p>
					</div>

					{shops.length > 0 && (
						<p className="hidden items-center gap-2 text-sm font-medium text-muted-foreground lg:flex">
							<Store className="h-4 w-4 text-secondary" aria-hidden="true" />
							{shops.length} {shops.length === 1 ? "loja" : "lojas"} no Doceiro
						</p>
					)}
				</div>

				{isLoading ? (
					<StorefrontSkeleton />
				) : isError ? (
					<div className="rounded-[var(--radius)] border border-border bg-card px-6 py-12 text-center shadow-[var(--shadow-card)]">
						<Store
							className="mx-auto h-12 w-12 text-muted-foreground/35"
							strokeWidth={1.5}
							aria-hidden="true"
						/>
						<h3 className="mt-5 font-display text-2xl font-semibold italic text-foreground">
							As vitrines estão sendo arrumadas
						</h3>
						<p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
							Não conseguimos abrir as lojas agora. Tente novamente em
							instantes.
						</p>
						<Button
							type="button"
							variant="outline"
							className="mt-6"
							onClick={handleRetry}
						>
							Tentar novamente
						</Button>
					</div>
				) : featured.length === 0 ? (
					<div className="rounded-[var(--radius)] border border-border bg-card px-6 py-12 text-center shadow-[var(--shadow-card)]">
						<Sparkles
							className="mx-auto h-12 w-12 text-muted-foreground/35"
							strokeWidth={1.5}
							aria-hidden="true"
						/>
						<h3 className="mt-5 font-display text-2xl font-semibold italic text-foreground">
							As primeiras vitrines estão chegando
						</h3>
						<p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
							{shops.length > 0
								? "As lojas já existem, mas ainda estão preparando as primeiras peças. Volte em breve para espiar."
								: "Ainda não há lojas com peças publicadas. Que tal abrir a sua e ser a primeira?"}
						</p>
						{shops.length > 0 ? (
							<div className="mx-auto mt-6 flex max-w-xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm">
								<span className="text-muted-foreground">Lojas no Doceiro:</span>
								{shops.map((shop, index) => (
									<span key={shop.id}>
										<Link
											to={`/shop/${shop.id}`}
											className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
										>
											{shop.name}
										</Link>
										{index < shops.length - 1 && (
											<span className="text-muted-foreground"> · </span>
										)}
									</span>
								))}
							</div>
						) : (
							<Link to="/cadastro" className="btn-base btn-md btn-primary mt-6">
								Criar minha loja
							</Link>
						)}
					</div>
				) : (
					<>
						<ul className="space-y-6">
							{featured.map((window) => (
								<li key={window.shop.id}>
									<ShopWindowCard
										shop={window.shop}
										products={window.products}
									/>
								</li>
							))}
						</ul>

						{otherShops.length > 0 && (
							<nav
								className="mt-8 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm"
								aria-label="Outras lojas do Doceiro"
							>
								<span className="text-muted-foreground">
									Também com vitrine aberta:
								</span>
								{otherShops.map((window, index) => (
									<span key={window.shop.id}>
										<Link
											to={`/shop/${window.shop.id}`}
											className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
										>
											{window.shop.name}
										</Link>
										{index < otherShops.length - 1 && (
											<span className="text-muted-foreground"> · </span>
										)}
									</span>
								))}
							</nav>
						)}
					</>
				)}
			</div>
		</section>
	);
}
