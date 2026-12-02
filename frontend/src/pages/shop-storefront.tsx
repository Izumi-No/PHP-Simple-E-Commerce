"use client";

import { ProductCard } from "@/components/marketplace/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollectables, useShop } from "@/hooks";
import {
	ArrowRight,
	Heart,
	Mail,
	MapPin,
	Package,
	Search,
	Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

export function ShopStorefrontPage() {
	const { shopId } = useParams<{ shopId: string }>();
	const { data: shop, isLoading: loadingShop } = useShop(shopId || "");
	const [searchQuery, setSearchQuery] = useState("");
	const [activeCategory, setActiveCategory] = useState<string>("all");

	const { data: collectables, isLoading: loadingProducts } = useCollectables({
		shopId: shopId || "",
	});

	const categories = useMemo(() => {
		if (!collectables) return [];
		const cats = new Set(
			collectables
				.map((c) => c.category)
				.filter((c): c is string => Boolean(c)),
		);
		return ["all", ...Array.from(cats)];
	}, [collectables]);

	const filteredProducts = useMemo(() => {
		if (!collectables) return [];
		return collectables.filter((product) => {
			const matchesSearch =
				searchQuery === "" ||
				product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
				product.category?.toLowerCase().includes(searchQuery.toLowerCase());

			const matchesCategory =
				activeCategory === "all" || product.category === activeCategory;

			return matchesSearch && matchesCategory;
		});
	}, [collectables, searchQuery, activeCategory]);

	if (loadingShop) {
		return (
			<div className="min-h-screen bg-background flex items-center justify-center">
				<div className="animate-pulse space-y-4 max-w-4xl mx-auto px-4">
					<div className="h-40 bg-muted rounded-xl" />
					<div className="h-8 bg-muted rounded w-1/3" />
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
						{Array.from({ length: 6 }).map((_, i) => (
							<div key={i} className="space-y-2">
								<div className="aspect-square bg-muted rounded-xl" />
								<div className="h-4 bg-muted rounded w-3/4" />
								<div className="h-4 bg-muted rounded w-1/2" />
							</div>
						))}
					</div>
				</div>
			</div>
		);
	}

	if (!shop) {
		return (
			<div className="min-h-screen bg-background flex items-center justify-center px-4">
				<Card className="max-w-md w-full text-center p-8">
					<Sparkles
						className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4"
						aria-hidden="true"
					/>
					<h1 className="font-display italic text-2xl font-semibold text-foreground mb-2">
						Loja não encontrada
					</h1>
					<p className="text-muted-foreground mb-6">
						Esta loja não existe ou foi removida.
					</p>
					<Button asChild>
						<Link to="/">Voltar ao Início</Link>
					</Button>
				</Card>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background">
			{/* Hero / Shop Header */}
			<header className="relative overflow-hidden">
				{shop.banner ? (
					<div className="absolute inset-0 z-0">
						<img
							src={shop.banner}
							alt={shop.name}
							className="w-full h-full object-cover"
						/>
						<div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent" />
					</div>
				) : (
					<div className="absolute inset-0 z-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
				)}

				<div className="relative z-10 container mx-auto px-4 py-16 lg:py-24">
					<div className="max-w-4xl mx-auto">
						<div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
							<div>
								<Badge variant="outline" className="mb-3">
									<Sparkles className="mr-1 h-3 w-3" aria-hidden="true" />
									Loja Oficial
								</Badge>
								<h1 className="font-display italic text-4xl lg:text-5xl font-semibold text-foreground mb-3">
									{shop.name}
								</h1>
								<p className="text-lg text-muted-foreground max-w-2xl">
									Colecionáveis artesanais feitos com carinho. Cada peça é
									única.
								</p>
							</div>
							<div className="flex flex-wrap gap-3">
								<Button variant="outline" asChild>
									<Link to="/wishlist">
										<Heart className="mr-2 h-4 w-4" aria-hidden="true" />
										Minha wishlist
									</Link>
								</Button>
								<Button asChild>
									<a href={`mailto:contato@doceiro.com?subject=Contato%20sobre%20a%20loja%20${encodeURIComponent(shop.name)}`}>
										<Mail className="mr-2 h-4 w-4" aria-hidden="true" />
										Contatar
									</a>
								</Button>
							</div>
						</div>

						{/* Shop Meta */}
						<div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-t border-border/50 pt-6">
							<div className="flex items-center gap-2">
								<MapPin className="h-4 w-4" aria-hidden="true" />
								<span>Brasil</span>
							</div>
							<div className="flex items-center gap-2">
								<Sparkles className="h-4 w-4" aria-hidden="true" />
								<span>
									Membro desde{" "}
									{Number.isNaN(shop.createdAt.getTime())
										? "recentemente"
										: shop.createdAt.toLocaleDateString("pt-BR", {
												month: "long",
												year: "numeric",
											})}
								</span>
							</div>
						</div>
					</div>
				</div>
			</header>

			{/* Products Section */}
			<main className="container mx-auto px-4 py-12">
				{/* Search & Filters */}
				<div className="flex flex-col lg:flex-row gap-6 mb-8 items-start">
					<div className="relative flex-1">
						<Search
							className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							type="search"
							placeholder="Buscar na loja..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="pl-10"
							aria-label="Buscar produtos"
						/>
					</div>
				</div>

				{/* Category Tabs */}
				{categories.length > 1 && (
					<Tabs
						value={activeCategory}
						onValueChange={setActiveCategory}
						className="mb-8"
					>
						<TabsList
							className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 p-1"
							role="tablist"
							aria-label="Categorias"
						>
							{categories.map((category) => (
								<TabsTrigger
									key={category}
									value={category}
									className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm"
								>
									{category === "all" ? (
										<Package className="h-4 w-4" aria-hidden="true" />
									) : (
										category.charAt(0).toUpperCase() + category.slice(1)
									)}
									<span className="hidden sm:inline">
										{category === "all" ? "Todos" : category}
									</span>
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>
				)}

				{/* Results Count */}
				<div className="mb-6 flex items-center justify-between">
					<p className="text-sm text-muted-foreground">
						{filteredProducts.length} produto
						{filteredProducts.length !== 1 ? "s" : ""} encontrado
						{filteredProducts.length !== 1 ? "s" : ""}
						{searchQuery && ` para "${searchQuery}"`}
						{activeCategory !== "all" && ` em ${activeCategory}`}
					</p>
				</div>

				{/* Product Grid */}
				{loadingProducts && !collectables ? (
					<div
						className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
						aria-busy="true"
						aria-label="Carregando produtos"
					>
						{Array.from({ length: 8 }).map((_, i) => (
							<div key={i} className="animate-pulse">
								<div className="aspect-square bg-muted rounded-xl mb-3" />
								<div className="h-4 bg-muted rounded w-3/4 mb-2" />
								<div className="h-4 bg-muted rounded w-1/2 mb-2" />
								<div className="h-8 bg-muted rounded w-24" />
							</div>
						))}
					</div>
				) : filteredProducts.length === 0 ? (
					<div className="text-center py-16">
						<Package
							className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4"
							aria-hidden="true"
						/>
						<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
							{searchQuery
								? "Nenhum produto encontrado"
								: "Esta loja ainda não tem produtos"}
						</h3>
						<p className="text-muted-foreground max-w-xs mx-auto mb-6">
							{searchQuery
								? "Tente ajustar sua busca."
								: "Volte em breve para novidades!"}
						</p>
						{searchQuery && (
							<Button variant="outline" onClick={() => setSearchQuery("")}>
								Limpar busca
							</Button>
						)}
					</div>
				) : (
					<div
						className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
						role="list"
						aria-label="Produtos da loja"
					>
						{filteredProducts.map((product, index) => (
							<ProductCard
								key={product.id}
								product={product}
								delay={index % 8}
							/>
						))}
					</div>
				)}

				{/* Load More */}
				{filteredProducts.length > 0 && !loadingProducts && (
					<div className="mt-12 text-center">
						<Button variant="outline" size="lg" disabled>
							Carregar mais
							<ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
						</Button>
						<p className="mt-2 text-xs text-muted-foreground">
							Paginação será implementada em breve
						</p>
					</div>
				)}
			</main>

			{/* Footer CTA */}
			<section className="py-16 bg-gradient-to-r from-primary/10 via-background to-secondary/10">
				<div className="container mx-auto px-4 text-center">
					<Sparkles
						className="h-10 w-10 text-primary mx-auto mb-4"
						aria-hidden="true"
					/>
					<h2 className="font-display italic text-3xl font-semibold text-foreground mb-3">
						Quer vender aqui também? 💌
					</h2>
					<p className="text-muted-foreground mb-6 max-w-md mx-auto">
						Crie sua loja no Doceiro e comece a vender seus colecionáveis
						artesanais hoje mesmo.
					</p>
					<Button asChild size="lg">
						<Link to="/shop/create">Criar Minha Loja ✨</Link>
					</Button>
				</div>
			</section>
		</div>
	);
}
