"use client";

import { ProductCard } from "@/components/marketplace/product-card";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QuantityInput } from "@/components/ui/quantity-input";
import { Rating } from "@/components/ui/rating";
import {
	useCollectable,
	useCollectables,
	useCreateImpression,
	useDeleteImpression,
	useImpressions,
	useMyImpression,
	useUpdateImpression,
	useWishlist,
	useAddToWishlist,
	useRemoveWishlistItem,
} from "@/hooks";
import { toast } from "@/hooks/use-toast";
import { cn, formatCurrency } from "@/lib/utils";
import {
	ChevronLeft,
	Heart,
	Loader2,
	MessageCircle,
	RotateCcw,
	Shield,
	ShoppingBag,
	Sparkles,
	Trash2,
	Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export function ProductDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { user } = useAuth();
	const { addItem } = useCart();

	const { data: product, isLoading, isError } = useCollectable(id || "");
	const { data: relatedCollectables } = useCollectables(
		{ shopId: product?.shopId },
		{ enabled: !!product?.shopId },
	);
	const { data: wishlist } = useWishlist();
	const addToWishlist = useAddToWishlist();
	const removeWishlistItem = useRemoveWishlistItem();

	const { data: impressions = [] } = useImpressions(product?.id ?? "");
	const { data: myImpression } = useMyImpression(product?.id ?? "");
	const createImpression = useCreateImpression(product?.id ?? "");
	const updateImpression = useUpdateImpression(product?.id ?? "");
	const deleteImpression = useDeleteImpression(product?.id ?? "");

	const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
		null,
	);
	const [quantity, setQuantity] = useState(1);
	const [selectedImage, setSelectedImage] = useState<string | null>(null);
	const [reviewRating, setReviewRating] = useState(5);
	const [reviewContent, setReviewContent] = useState("");
	const [isEditingImpression, setIsEditingImpression] = useState(false);
	const [editRating, setEditRating] = useState(5);
	const [editContent, setEditContent] = useState("");

	const selectedVariant = useMemo(() => {
		if (!product) return null;
		return (
			product.variants.find((variant) => variant.id === selectedVariantId) ??
			product.variants[0] ??
			null
		);
	}, [product, selectedVariantId]);

	const galleryImages = useMemo(() => {
		const images = product?.images ?? [];
		const variantImage = selectedVariant?.imageUrl;
		if (variantImage && !images.includes(variantImage)) {
			return [variantImage, ...images];
		}
		return images;
	}, [product?.images, selectedVariant?.imageUrl]);

	useEffect(() => {
		if (!product) return;
		setSelectedImage(selectedVariant?.imageUrl ?? product.images[0] ?? null);
	}, [product, selectedVariant]);

	useEffect(() => {
		setQuantity(1);
	}, [selectedVariant?.id]);

	if (isLoading) {
		return (
			<div className="container mx-auto px-4 py-12" aria-busy="true">
				<div className="grid lg:grid-cols-2 gap-8">
					<div className="aspect-square bg-muted rounded-[var(--radius)] skeleton animate-pulse" />
					<div className="space-y-4">
						<div className="h-6 bg-muted rounded w-1/3 skeleton animate-pulse" />
						<div className="h-8 bg-muted rounded w-1/2 skeleton animate-pulse" />
						<div className="h-4 bg-muted rounded w-full skeleton animate-pulse" />
						<div className="h-4 bg-muted rounded w-2/3 skeleton animate-pulse" />
						<div className="h-12 bg-muted rounded w-48 skeleton animate-pulse" />
					</div>
				</div>
			</div>
		);
	}

	if (isError || !product) {
		return (
			<div className="container mx-auto px-4 py-16 text-center">
				<Sparkles
					className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4"
					aria-hidden="true"
				/>
				<h2 className="font-display italic text-2xl font-semibold text-foreground mb-3">
					Colecionável não encontrado
				</h2>
				<p className="text-muted-foreground mb-6">
					Este item pode ter sido removido ou não existe.
				</p>
				<Link to="/colecionaveis">
					<Button>Voltar para a loja</Button>
				</Link>
			</div>
		);
	}

	const stock = selectedVariant
		? selectedVariant.quantity
		: (product.stock ?? 0);
	const soldOut = stock <= 0;
	const price = selectedVariant?.priceOverride ?? product.price;
	const maxQuantity = Math.max(1, stock);
	const displayImage =
		selectedImage && galleryImages.includes(selectedImage)
			? selectedImage
			: (galleryImages[0] ?? null);

	const wishlistEntry = wishlist?.items.find(
		(entry) =>
			entry.collectableId === product.id &&
			(selectedVariant ? entry.variantId === selectedVariant.id : true),
	);

	const averageRating =
		impressions.length > 0
			? impressions.reduce((sum, impression) => sum + impression.rating, 0) /
				impressions.length
			: 0;

	const relatedProducts = (relatedCollectables ?? [])
		.filter((item) => item.id !== product.id)
		.slice(0, 4);

	const requireLogin = () => {
		toast({
			title: "Entre para continuar 💌",
			description: "Sua caixinha e wishlist ficam salvas na sua conta.",
		});
		navigate("/login");
	};

	const handleAddToCart = async () => {
		if (soldOut) return;
		if (!user) {
			requireLogin();
			return;
		}

		try {
			await addItem({
				collectableId: product.id,
				variantId: selectedVariant?.id ?? null,
				quantity,
			});
			toast({
				title: "Adicionado ao carrinho! 💕",
				description: `${product.name} está na sua caixinha.`,
				variant: "success",
			});
		} catch {
			toast({
				title: "Não foi possível adicionar",
				description: "Tente novamente em instantes.",
				variant: "destructive",
			});
		}
	};

	const handleWishlist = async () => {
		if (!user) {
			requireLogin();
			return;
		}

		try {
			if (wishlistEntry) {
				await removeWishlistItem.mutateAsync(wishlistEntry.id);
				toast({
					title: "Removido da wishlist",
					description: `${product.name} saiu da sua lista.`,
				});
			} else {
				await addToWishlist.mutateAsync({
					collectable_id: product.id,
					variant_id: selectedVariant?.id ?? undefined,
					quantity: 1,
				});
				toast({
					title: "Salvo na wishlist! 💕",
					description: `${product.name} está na sua lista.`,
					variant: "success",
				});
			}
		} catch {
			toast({
				title: "Não foi possível atualizar a wishlist",
				description: "Tente novamente em instantes.",
				variant: "destructive",
			});
		}
	};

	const handleReviewSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (!user) {
			requireLogin();
			return;
		}

		try {
			await createImpression.mutateAsync({
				rating: reviewRating,
				content: reviewContent.trim() || undefined,
				images: [],
			});
			setReviewContent("");
			toast({
				title: "Impressão publicada! ⭐",
				description: "Obrigada por compartilhar sua experiência.",
				variant: "success",
			});
		} catch {
			toast({
				title: "Não foi possível publicar",
				description: "Você já avaliou este colecionável ou tente novamente.",
				variant: "destructive",
			});
		}
	};

	const startEditingImpression = () => {
		if (!myImpression) return;
		setEditRating(myImpression.rating);
		setEditContent(myImpression.content ?? "");
		setIsEditingImpression(true);
	};

	const handleUpdateImpression = async (event: React.FormEvent) => {
		event.preventDefault();
		if (!myImpression) return;

		try {
			await updateImpression.mutateAsync({
				id: myImpression.id,
				data: {
					rating: editRating,
					content: editContent.trim() || undefined,
					images: myImpression.images,
				},
			});
			setIsEditingImpression(false);
			toast({
				title: "Impressão atualizada",
				description: "Sua avaliação foi salva.",
				variant: "success",
			});
		} catch {
			toast({
				title: "Não foi possível atualizar",
				description: "Tente novamente em instantes.",
				variant: "destructive",
			});
		}
	};

	const handleDeleteImpression = async () => {
		if (!myImpression) return;
		if (!confirm("Excluir sua impressão? Esta ação não pode ser desfeita.")) {
			return;
		}

		try {
			await deleteImpression.mutateAsync(myImpression.id);
			setIsEditingImpression(false);
			toast({
				title: "Impressão excluída",
				description: "Você pode avaliar novamente quando quiser.",
			});
		} catch {
			toast({
				title: "Não foi possível excluir",
				description: "Tente novamente em instantes.",
				variant: "destructive",
			});
		}
	};

	return (
		<div className="min-h-screen bg-background py-8">
			<div className="container mx-auto px-4">
				{/* Breadcrumb */}
				<nav
					className="mb-8 flex items-center gap-2 text-sm text-muted-foreground"
					aria-label="Navegação"
				>
					<Link
						to="/"
						className="hover:text-foreground transition-colors flex items-center gap-1"
					>
						<ChevronLeft className="h-4 w-4" aria-hidden="true" />
						Início
					</Link>
					<span aria-hidden="true">/</span>
					<Link
						to={`/shop/${product.shopId}`}
						className="hover:text-foreground transition-colors"
					>
						Loja
					</Link>
					<span aria-hidden="true">/</span>
					<span
						className="text-foreground truncate max-w-[200px]"
						aria-current="page"
					>
						{product.name}
					</span>
				</nav>

				<div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
					{/* Product Gallery */}
					<div className="space-y-4">
						<div className="aspect-square bg-muted rounded-[var(--radius)] overflow-hidden relative">
							{displayImage ? (
								<img
									src={displayImage}
									alt={product.name}
									className="h-full w-full object-cover"
								/>
							) : (
								<div className="grid h-full w-full place-items-center text-muted-foreground/30">
									<Sparkles className="h-16 w-16" aria-hidden="true" />
								</div>
							)}
							{soldOut && (
								<div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
									<Badge variant="sold" className="text-lg px-4 py-2">
										Esgotado
									</Badge>
								</div>
							)}
						</div>

						{galleryImages.length > 1 && (
							<div className="flex gap-2" aria-label="Outras imagens">
								{galleryImages.map((image, index) => (
									<button
										key={`${image}-${index}`}
										type="button"
										onClick={() => setSelectedImage(image)}
										className={cn(
											"aspect-square flex-1 overflow-hidden rounded-lg border bg-muted transition-colors",
											displayImage === image
												? "border-primary"
												: "border-border/50 hover:border-primary/50",
										)}
										aria-label={`Ver imagem ${index + 1} de ${product.name}`}
										aria-pressed={displayImage === image}
									>
										<img
											src={image}
											alt=""
											className="h-full w-full object-cover"
										/>
									</button>
								))}
							</div>
						)}
					</div>

					{/* Product Info */}
					<div className="space-y-6">
						<div>
							<p className="text-sm text-primary font-medium mb-2">
								Colecionável artesanal
							</p>
							<h1 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-3">
								{product.name}
							</h1>

							{averageRating > 0 && (
								<div className="flex items-center gap-3 mb-3">
									<Rating value={averageRating} showValue size="md" />
									<span className="text-sm text-muted-foreground">
										({impressions.length}{" "}
										{impressions.length === 1 ? "impressão" : "impressões"})
									</span>
								</div>
							)}

							<div className="flex items-baseline gap-3 mb-4">
								<span className="font-display italic text-3xl font-semibold text-primary">
									{formatCurrency(price)}
								</span>
								{stock > 0 && stock <= 5 && (
									<Badge variant="limited" className="self-start">
										Só {stock} em estoque
									</Badge>
								)}
							</div>
						</div>

						<div className="border-t border-border pt-6">
							<h3 className="font-display italic text-lg font-semibold mb-3">
								Descrição
							</h3>
							<p className="text-muted-foreground whitespace-pre-line">
								{product.description}
							</p>
						</div>

						{product.tags.length > 0 && (
							<div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
								<Sparkles className="h-4 w-4" aria-hidden="true" />
								{product.tags.map((tag) => (
									<Badge key={tag.id} variant="secondary">
										{tag.name}
									</Badge>
								))}
							</div>
						)}

						{product.variants.length > 0 && (
							<div className="border-t border-border pt-6">
								<h3 className="font-display italic text-lg font-semibold mb-3">
									Escolha sua variante
								</h3>
								<div className="grid gap-2 sm:grid-cols-2">
									{product.variants.map((variant) => {
										const variantPrice =
											variant.priceOverride ?? product.price;
										const isSelected = selectedVariant?.id === variant.id;
										const variantSoldOut = variant.quantity <= 0;

										return (
											<button
												key={variant.id}
												type="button"
												onClick={() => setSelectedVariantId(variant.id)}
												disabled={variantSoldOut}
												className={cn(
													"rounded-[var(--radius)] border p-3 text-left transition-colors",
													isSelected
														? "border-primary bg-primary/5"
														: "border-border/60 hover:border-primary/50",
													variantSoldOut && "cursor-not-allowed opacity-50",
												)}
												aria-pressed={isSelected}
											>
												<span className="block text-sm font-medium text-foreground">
													{variant.name}
												</span>
												<span className="mt-1 block text-xs text-muted-foreground">
													{variant.condition}
													{variant.grading ? ` • ${variant.grading}` : ""}
												</span>
												<span className="mt-1 block text-sm font-semibold text-primary">
													{formatCurrency(variantPrice)}
												</span>
												<span className="mt-0.5 block text-xs text-muted-foreground">
													{variantSoldOut
														? "Esgotado"
														: `${variant.quantity} em estoque`}
												</span>
											</button>
										);
									})}
								</div>
							</div>
						)}

						<div className="border-t border-border pt-6">
							<h3 className="font-display italic text-lg font-semibold mb-4">
								Adicionar à caixinha
							</h3>

							<div className="flex items-center gap-4 mb-4">
								<QuantityInput
									value={quantity}
									onChange={setQuantity}
									min={1}
									max={maxQuantity}
									aria-label={`Quantidade de ${product.name}`}
								/>
								{stock > 0 && (
									<span className="text-sm text-muted-foreground">
										{stock} disponível{stock !== 1 ? "is" : ""}
									</span>
								)}
							</div>

							<div className="flex flex-col sm:flex-row gap-3">
								<Button
									size="lg"
									className="flex-1"
									onClick={handleAddToCart}
									disabled={soldOut}
									aria-label={
										soldOut
											? "Esgotado"
											: `Adicionar ${product.name} ao carrinho`
									}
								>
									<ShoppingBag className="h-5 w-5 mr-2" aria-hidden="true" />
									{soldOut ? "Esgotado" : "Quero este"}
								</Button>

								<Button
									variant={wishlistEntry ? "secondary" : "outline"}
									size="lg"
									className="flex-1"
									onClick={handleWishlist}
									disabled={addToWishlist.isPending || removeWishlistItem.isPending}
								>
									{addToWishlist.isPending || removeWishlistItem.isPending ? (
										<Loader2
											className="h-5 w-5 mr-2 animate-spin"
											aria-hidden="true"
										/>
									) : (
										<Heart
											className={cn(
												"h-5 w-5 mr-2",
												wishlistEntry && "fill-current",
											)}
											aria-hidden="true"
										/>
									)}
									{wishlistEntry ? "Na wishlist" : "Wishlist"}
								</Button>
							</div>

							<p className="mt-3 text-xs text-muted-foreground text-center">
								Frete grátis acima de R$ 199 • Embalagem-presente inclusa 💌
							</p>
						</div>

						{/* Benefits */}
						<div className="grid grid-cols-2 gap-4 pt-6 border-t border-border">
							{[
								{ icon: Truck, label: "Frete grátis", desc: "Acima de R$ 199" },
								{
									icon: Shield,
									label: "Compra segura",
									desc: "Proteção total",
								},
								{
									icon: Heart,
									label: "Embalagem especial",
									desc: "Laço + cartão",
								},
								{
									icon: RotateCcw,
									label: "Troca fácil",
									desc: "Em até 30 dias",
								},
							].map((benefit) => (
								<div
									key={benefit.label}
									className="flex items-start gap-3 p-3 rounded-[var(--radius)] bg-muted/30 border border-border/50"
								>
									<div className="p-2 rounded-lg bg-primary/10 text-primary flex-shrink-0">
										<benefit.icon className="h-5 w-5" aria-hidden="true" />
									</div>
									<div>
										<p className="font-medium text-sm text-foreground">
											{benefit.label}
										</p>
										<p className="text-xs text-muted-foreground">
											{benefit.desc}
										</p>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>

				{/* Impressions */}
				<section className="mt-16" aria-labelledby="impressions-heading">
					<div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<h2
								id="impressions-heading"
								className="font-display italic text-2xl font-semibold"
							>
								Impressões da comunidade
							</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								Experiências reais de quem já recebeu esta peça.
							</p>
						</div>
						{impressions.length > 0 && (
							<div className="flex items-center gap-2">
								<Rating value={averageRating} size="md" showValue />
								<span className="text-sm text-muted-foreground">
									({impressions.length})
								</span>
							</div>
						)}
					</div>

					<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
						<div className="space-y-4">
							{impressions.length === 0 ? (
								<div className="card-base p-8 text-center">
									<MessageCircle
										className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30"
										aria-hidden="true"
									/>
									<p className="text-muted-foreground">
										Ainda não há impressões para este colecionável.
									</p>
								</div>
							) : (
								impressions.map((impression) => (
									<article
										key={impression.id}
										className="card-base p-5"
									>
										<div className="flex flex-wrap items-center justify-between gap-2">
											<div>
												<p className="font-medium text-foreground">
													@{impression.reviewerNickname}
												</p>
												<Rating value={impression.rating} size="sm" />
											</div>
											{impression.createdAt && (
												<time className="text-xs text-muted-foreground">
													{new Date(
														impression.createdAt,
													).toLocaleDateString("pt-BR")}
												</time>
											)}
										</div>
										{impression.content && (
											<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
												{impression.content}
											</p>
										)}
									</article>
								))
							)}
						</div>

						<div className="card-base h-fit p-5">
							<h3 className="font-display italic text-lg font-semibold">
								Deixe sua impressão
							</h3>
							{!user ? (
								<>
									<p className="mt-2 text-sm text-muted-foreground">
										Entre na sua conta para avaliar este colecionável.
									</p>
									<Button
										className="mt-4 w-full"
										onClick={() => navigate("/login")}
									>
										Entrar para avaliar
									</Button>
								</>
							) : myImpression ? (
								<>
									{isEditingImpression ? (
										<form
											className="mt-3 space-y-3"
											onSubmit={handleUpdateImpression}
										>
											<div>
												<span className="mb-1 block text-sm font-medium text-foreground">
													Sua nota
												</span>
												<Rating
													value={editRating}
													interactive
													onChange={setEditRating}
													size="lg"
												/>
											</div>
											<textarea
												value={editContent}
												onChange={(event) => setEditContent(event.target.value)}
												placeholder="Conte como foi sua experiência..."
												className="input-field min-h-24 w-full resize-y"
												aria-label="Conteúdo da impressão"
											/>
											<div className="flex gap-2">
												<Button
													type="button"
													variant="outline"
													className="flex-1"
													onClick={() => setIsEditingImpression(false)}
													disabled={updateImpression.isPending}
												>
													Cancelar
												</Button>
												<Button
													type="submit"
													className="flex-1"
													disabled={updateImpression.isPending}
												>
													{updateImpression.isPending ? (
														<Loader2
															className="mr-2 h-4 w-4 animate-spin"
															aria-hidden="true"
														/>
													) : null}
													Salvar
												</Button>
											</div>
										</form>
									) : (
										<>
											<p className="mt-2 text-sm text-muted-foreground">
												Você já avaliou este colecionável.
											</p>
											<div className="mt-3">
												<Rating value={myImpression.rating} size="md" />
												{myImpression.content && (
													<p className="mt-2 text-sm text-muted-foreground">
														{myImpression.content}
													</p>
												)}
											</div>
											<div className="mt-4 flex gap-2">
												<Button
													variant="outline"
													size="sm"
													className="flex-1"
													onClick={startEditingImpression}
												>
													Editar
												</Button>
												<Button
													variant="ghost"
													size="sm"
													className="flex-1 text-destructive hover:text-destructive"
													onClick={handleDeleteImpression}
													disabled={deleteImpression.isPending}
												>
													<Trash2
														className="mr-1.5 h-4 w-4"
														aria-hidden="true"
													/>
													Excluir
												</Button>
											</div>
										</>
									)}
								</>
							) : (
								<form className="mt-3 space-y-3" onSubmit={handleReviewSubmit}>
									<div>
										<span className="mb-1 block text-sm font-medium text-foreground">
											Sua nota
										</span>
										<Rating
											value={reviewRating}
											interactive
											onChange={setReviewRating}
											size="lg"
										/>
									</div>
									<textarea
										value={reviewContent}
										onChange={(event) => setReviewContent(event.target.value)}
										placeholder="Conte como foi sua experiência..."
										className="input-field min-h-24 w-full resize-y"
										aria-label="Conteúdo da impressão"
									/>
									<Button
										type="submit"
										className="w-full"
										disabled={createImpression.isPending}
									>
										{createImpression.isPending ? (
											<Loader2
												className="mr-2 h-4 w-4 animate-spin"
												aria-hidden="true"
											/>
										) : (
											<MessageCircle
												className="mr-2 h-4 w-4"
												aria-hidden="true"
											/>
										)}
										Publicar impressão
									</Button>
								</form>
							)}
						</div>
					</div>
				</section>

				{relatedProducts.length > 0 && (
					<section className="mt-16" aria-labelledby="related-heading">
						<h2
							id="related-heading"
							className="font-display italic text-2xl font-semibold text-center mb-8"
						>
							Também vai amar ✨
						</h2>
						<div
							className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
							role="list"
						>
							{relatedProducts.map((item, index) => (
								<div key={item.id} role="listitem">
									<ProductCard product={item} delay={index} />
								</div>
							))}
						</div>
					</section>
				)}
			</div>
		</div>
	);
}
