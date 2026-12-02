"use client";

import { ProductCard } from "@/components/marketplace/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollectables } from "@/hooks/use-collectables";
import { useShops } from "@/hooks/use-shops";
import type { CollectableListItem, Shop } from "@/lib/api";
import { ArrowUpRight, Package, Search, Sparkles, Store, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

function ShopMonogram({ name }: { name: string }) {
	return (
		<span
			className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted font-display text-lg font-semibold italic text-foreground"
			aria-hidden="true"
		>
			{name.trim().charAt(0).toUpperCase() || "✿"}
		</span>
	);
}

function ShopCard({ shop, count }: { shop: Shop; count: number }) {
	return (
		<Link
			to={`/shop/${shop.id}`}
			className="group flex items-center gap-3 rounded-[var(--radius)] border border-border bg-card p-3 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-hover)]"
		>
			<ShopMonogram name={shop.name} />
			<span className="min-w-0 flex-1">
				<span className="block truncate font-display text-base font-semibold italic text-foreground group-hover:text-primary">
					{shop.name}
				</span>
				<span className="block text-xs text-muted-foreground">
					{count} {count === 1 ? "peça" : "peças"} na vitrine
				</span>
			</span>
			<ArrowUpRight
				className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
				aria-hidden="true"
			/>
		</Link>
	);
}

export function CatalogPage() {
	const shopsQuery = useShops();
	const collectablesQuery = useCollectables();

	const shops = shopsQuery.data ?? [];
	const collectables = collectablesQuery.data ?? [];

	const [search, setSearch] = useState("");
	const [shopFilter, setShopFilter] = useState<string>("all");

	const shopNameById = useMemo(() => {
		const map = new Map<string, string>();
		for (const shop of shops) map.set(shop.id, shop.name);
		return map;
	}, [shops]);

	const countByShop = useMemo(() => {
		const map = new Map<string, number>();
		for (const item of collectables) {
			map.set(item.shopId, (map.get(item.shopId) ?? 0) + 1);
		}
		return map;
	}, [collectables]);

	const filtered = useMemo(() => {
		const term = search.trim().toLowerCase();
		return collectables.filter((item: CollectableListItem) => {
			const matchesShop =
				shopFilter === "all" || item.shopId === shopFilter;
			const matchesSearch =
				term === "" ||
				item.name.toLowerCase().includes(term) ||
				item.description.toLowerCase().includes(term) ||
				(shopNameById.get(item.shopId) ?? "")
					.toLowerCase()
					.includes(term);
			return matchesShop && matchesSearch;
		});
	}, [collectables, search, shopFilter, shopNameById]);

	const isLoading = shopsQuery.isLoading || collectablesQuery.isLoading;
	const isError =
		(shopsQuery.isError && shops.length === 0) ||
		(collectablesQuery.isError && collectables.length === 0);

	const handleRetry = () => {
		void shopsQuery.refetch();
		void collectablesQuery.refetch();
	};

	return (
		<div className="min-h-screen bg-background">
			<header className="border-b border-border/60 bg-gradient-to-b from-primary/5 to-background">
				<div className="container mx-auto px-4 py-12 lg:py-16">
					<Badge variant="outline" className="mb-4 inline-flex items-center gap-1.5">
						<Sparkles className="h-3 w-3" aria-hidden="true" />
						Catálogo Doceiro
					</Badge>
					<h1 className="font-display text-4xl font-semibold italic text-foreground lg:text-5xl">
						Colecionáveis
					</h1>
					<p className="mt-3 max-w-2xl text-lg text-muted-foreground">
						Explore as peças de todas as lojas do Doceiro e acesse cada vitrine
						diretamente.
					</p>

					<div className="mt-8 flex flex-col gap-3 sm:flex-row">
						<div className="relative flex-1">
							<Search
								className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
								aria-hidden="true"
							/>
							<Input
								type="search"
								value={search}
								onChange={(event) => setSearch(event.target.value)}
								placeholder="Buscar por nome, descrição ou loja..."
								className="pl-10"
								aria-label="Buscar colecionáveis"
							/>
						</div>
						<Button
							type="button"
							variant="outline"
							onClick={() => setShopFilter("all")}
							disabled={shopFilter === "all"}
						>
							Todas as lojas
						</Button>
					</div>
				</div>
			</header>

			<main className="container mx-auto px-4 py-10">
				{/* Shops */}
				<section aria-labelledby="shops-heading" className="mb-12">
					<div className="mb-5 flex items-center gap-2">
						<Store className="h-5 w-5 text-secondary" aria-hidden="true" />
						<h2
							id="shops-heading"
							className="font-display text-2xl font-semibold italic text-foreground"
						>
							Lojas do Doceiro ({shops.length})
						</h2>
					</div>

					{isLoading ? (
						<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
							{Array.from({ length: 6 }).map((_, index) => (
								<Skeleton key={index} className="h-20 w-full" />
							))}
						</div>
					) : shops.length === 0 ? (
						<p className="rounded-[var(--radius)] border border-border bg-card p-6 text-sm text-muted-foreground">
							Nenhuma loja cadastrada ainda.
						</p>
					) : (
						<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
							{shops.map((shop) => (
								<ShopCard
									key={shop.id}
									shop={shop}
									count={countByShop.get(shop.id) ?? 0}
								/>
							))}
						</div>
					)}
				</section>

				{/* Shop filter chips */}
				{shops.length > 0 && (
					<div className="mb-8 flex flex-wrap gap-2">
						<Button
							type="button"
							size="sm"
							variant={shopFilter === "all" ? "default" : "outline"}
							onClick={() => setShopFilter("all")}
						>
							Todos
						</Button>
						{shops.map((shop) => (
							<Button
								key={shop.id}
								type="button"
								size="sm"
								variant={shopFilter === shop.id ? "default" : "outline"}
								onClick={() => setShopFilter(shop.id)}
							>
								{shop.name}
							</Button>
						))}
					</div>
				)}

				{/* Products */}
				<section aria-labelledby="products-heading">
					<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
						<h2
							id="products-heading"
							className="font-display text-2xl font-semibold italic text-foreground"
						>
							Peças encontradas ({filtered.length})
						</h2>
						{(search !== "" || shopFilter !== "all") && (
							<Button
								type="button"
								size="sm"
								variant="ghost"
								onClick={() => {
									setSearch("");
									setShopFilter("all");
								}}
							>
								<X className="mr-1.5 h-4 w-4" aria-hidden="true" />
								Limpar filtros
							</Button>
						)}
					</div>

					{isLoading ? (
						<div
							className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
							aria-busy="true"
							aria-label="Carregando colecionáveis"
						>
							{Array.from({ length: 8 }).map((_, index) => (
								<div key={index} className="animate-pulse">
									<div className="aspect-square rounded-xl bg-muted" />
									<div className="mt-3 h-4 w-3/4 rounded bg-muted" />
									<div className="mt-2 h-3 w-1/2 rounded bg-muted" />
								</div>
							))}
						</div>
					) : isError ? (
						<div className="rounded-[var(--radius)] border border-border bg-card p-10 text-center">
							<Store
								className="mx-auto h-12 w-12 text-muted-foreground/35"
								strokeWidth={1.5}
								aria-hidden="true"
							/>
							<h3 className="mt-4 font-display text-xl font-semibold italic text-foreground">
								Não conseguimos carregar o catálogo
							</h3>
							<p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
								Tente novamente em instantes.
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
					) : filtered.length === 0 ? (
						<div className="rounded-[var(--radius)] border border-border bg-card p-10 text-center">
							<Package
								className="mx-auto h-12 w-12 text-muted-foreground/35"
								strokeWidth={1.5}
								aria-hidden="true"
							/>
							<h3 className="mt-4 font-display text-xl font-semibold italic text-foreground">
								Nenhum colecionável encontrado
							</h3>
							<p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
								{search !== "" || shopFilter !== "all"
									? "Ajuste a busca ou remova os filtros para ver mais peças."
									: "Ainda não há peças publicadas. Volte em breve!"}
							</p>
						</div>
					) : (
						<div
							className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
							role="list"
							aria-label="Colecionáveis do catálogo"
						>
							{filtered.map((item, index) => (
								<div key={item.id} role="listitem">
									<ProductCard product={item} delay={index % 8} />
								</div>
							))}
						</div>
					)}
				</section>
			</main>
		</div>
	);
}
