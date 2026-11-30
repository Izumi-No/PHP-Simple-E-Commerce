"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { QuantityInput } from "@/components/ui/quantity-input";
import {
	useRemoveWishlistItem,
	useUpdateWishlistItem,
	useWishlist,
} from "@/hooks";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import {
	Heart,
	Loader2,
	LogIn,
	RefreshCw,
	ShoppingBag,
	Sparkles,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export function WishlistPage() {
	const { user, isLoading: isAuthLoading } = useAuth();
	const { addItem, setIsOpen } = useCart();
	const wishlistQuery = useWishlist();
	const removeItem = useRemoveWishlistItem();
	const updateItem = useUpdateWishlistItem();
	const [isAddingAll, setIsAddingAll] = useState(false);

	const items = wishlistQuery.data?.items ?? [];
	const totalValue = items.reduce(
		(sum, item) => sum + item.effectivePrice * item.quantity,
		0,
	);
	const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);

	const handleAddToCart = async (item: (typeof items)[number]) => {
		try {
			await addItem({
				collectableId: item.collectableId,
				variantId: item.variantId,
				quantity: item.quantity,
			});
			toast({
				title: "Adicionado ao carrinho! 💕",
				description: `${item.collectableName} está na sua caixinha.`,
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

	const handleRemove = async (itemId: string, name: string) => {
		try {
			await removeItem.mutateAsync(itemId);
			toast({
				title: "Removido da wishlist",
				description: `${name} saiu da sua lista.`,
			});
		} catch {
			toast({
				title: "Não foi possível remover",
				description: "Tente novamente em instantes.",
				variant: "destructive",
			});
		}
	};

	const handleAddAll = async () => {
		if (items.length === 0) return;

		setIsAddingAll(true);
		try {
			for (const item of items) {
				await addItem({
					collectableId: item.collectableId,
					variantId: item.variantId,
					quantity: item.quantity,
				});
			}
			toast({
				title: "Wishlist adicionada ao carrinho! 💕",
				description: "Todos os itens estão na sua caixinha.",
				variant: "success",
			});
			setIsOpen(true);
		} catch {
			toast({
				title: "Não foi possível adicionar tudo",
				description: "Alguns itens podem não ter sido adicionados.",
				variant: "destructive",
			});
		} finally {
			setIsAddingAll(false);
		}
	};

	if (isAuthLoading) {
		return (
			<div className="min-h-screen bg-background py-16">
				<div className="container mx-auto px-4">
					<div className="mx-auto max-w-4xl space-y-4" aria-busy="true">
						<div className="h-10 w-64 animate-pulse rounded bg-muted" />
						<div className="h-4 w-48 animate-pulse rounded bg-muted" />
						<div className="mt-8 space-y-4">
							{Array.from({ length: 3 }).map((_, index) => (
								<div
									key={index}
									className="flex gap-4 rounded-[var(--radius)] border border-border/50 p-4"
								>
									<div className="h-24 w-24 animate-pulse rounded-lg bg-muted" />
									<div className="flex-1 space-y-3">
										<div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
										<div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (!user) {
		return (
			<div className="min-h-screen bg-background py-16">
				<div className="container mx-auto px-4 text-center">
					<div className="mx-auto max-w-md">
						<Heart
							className="mx-auto mb-6 h-20 w-20 text-muted-foreground/30"
							aria-hidden="true"
						/>
						<h2 className="mb-3 font-display italic text-3xl font-semibold text-foreground">
							Entre para ver sua wishlist ✿
						</h2>
						<p className="mb-8 text-muted-foreground">
							Salve seus colecionáveis favoritos na sua conta e encontre tudo
							aqui quando voltar.
						</p>
						<Button size="lg" asChild>
							<Link to="/login">
								<LogIn className="mr-2 h-4 w-4" aria-hidden="true" />
								Entrar na minha conta
							</Link>
						</Button>
					</div>
				</div>
			</div>
		);
	}

	if (wishlistQuery.isLoading) {
		return (
			<div className="min-h-screen bg-background py-16">
				<div className="container mx-auto px-4">
					<div className="mx-auto max-w-4xl space-y-4" aria-busy="true">
						<div className="h-10 w-64 animate-pulse rounded bg-muted" />
						<div className="h-4 w-48 animate-pulse rounded bg-muted" />
						<div className="mt-8 space-y-4">
							{Array.from({ length: 3 }).map((_, index) => (
								<div
									key={index}
									className="flex gap-4 rounded-[var(--radius)] border border-border/50 p-4"
								>
									<div className="h-24 w-24 animate-pulse rounded-lg bg-muted" />
									<div className="flex-1 space-y-3">
										<div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
										<div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (wishlistQuery.isError) {
		return (
			<div className="min-h-screen bg-background py-16">
				<div className="container mx-auto px-4 text-center">
					<div className="mx-auto max-w-md">
						<RefreshCw
							className="mx-auto mb-6 h-16 w-16 text-muted-foreground/30"
							aria-hidden="true"
						/>
						<h2 className="mb-3 font-display italic text-2xl font-semibold text-foreground">
							Não conseguimos abrir sua wishlist
						</h2>
						<p className="mb-6 text-muted-foreground">
							Verifique sua conexão e tente novamente.
						</p>
						<Button onClick={() => wishlistQuery.refetch()}>
							<RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
							Tentar novamente
						</Button>
					</div>
				</div>
			</div>
		);
	}

	if (items.length === 0) {
		return (
			<div className="min-h-screen bg-background py-16">
				<div className="container mx-auto px-4 text-center">
					<div className="mx-auto max-w-md">
						<Heart
							className="mx-auto mb-6 h-20 w-20 text-muted-foreground/30"
							aria-hidden="true"
						/>
						<h2 className="mb-3 font-display italic text-3xl font-semibold text-foreground">
							Sua wishlist está vazia ✿
						</h2>
						<p className="mb-8 text-muted-foreground">
							Comece a salvar seus colecionáveis favoritos para comprar depois
							ou compartilhar com quem você ama 💌
						</p>
						<Button size="lg" asChild>
							<Link to="/colecionaveis">Explorar colecionáveis</Link>
						</Button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background py-8">
			<div className="container mx-auto px-4">
				<div className="mx-auto max-w-4xl">
					{/* Header */}
					<div className="mb-8">
						<div className="mb-4 flex items-center gap-3">
							<Heart className="h-8 w-8 text-primary" aria-hidden="true" />
							<h1 className="font-display italic text-3xl font-semibold text-foreground">
								Minha Lista de Desejos
							</h1>
						</div>
						<p className="text-muted-foreground">
							{totalPieces} peça{totalPieces !== 1 ? "s" : ""} salva
							{totalPieces !== 1 ? "s" : ""} • Total:{" "}
							{formatCurrency(totalValue)}
						</p>
					</div>

					{/* Wishlist Items */}
					<div className="space-y-4" role="list" aria-label="Itens da wishlist">
						{items.map((item, index) => (
							<div
								key={item.id}
								className="card-base flex gap-4 p-4 animate-fade-slide-up"
								style={{ animationDelay: `${index * 100}ms` }}
								role="listitem"
							>
								<Link
									to={`/product/${item.collectableId}`}
									className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted"
								>
									{item.variantImage || item.collectableImage ? (
										<img
											src={item.variantImage || item.collectableImage}
											alt={item.collectableName}
											className="h-full w-full object-cover"
											loading="lazy"
										/>
									) : (
										<Sparkles
											className="mx-auto my-auto h-8 w-8 text-muted-foreground/30"
											aria-hidden="true"
										/>
									)}
								</Link>

								<div className="flex min-w-0 flex-1 flex-col justify-between">
									<div>
										<Link
											to={`/product/${item.collectableId}`}
											className="block truncate font-display italic font-medium text-foreground hover:text-primary"
										>
											{item.collectableName}
										</Link>
										{(item.variantName || item.variantCondition) && (
											<p className="mt-0.5 truncate text-xs text-muted-foreground">
												{[item.variantName, item.variantCondition]
													.filter(Boolean)
													.join(" • ")}
											</p>
										)}
										<p className="mt-1 text-sm font-semibold text-primary">
											{formatCurrency(item.effectivePrice)}
										</p>
									</div>
									<div className="mt-3 flex flex-wrap items-center gap-2">
										<QuantityInput
											value={item.quantity}
											onChange={(quantity) =>
												updateItem.mutate({ itemId: item.id, quantity })
											}
											min={1}
											max={99}
											aria-label={`Quantidade de ${item.collectableName}`}
										/>
										<Button
											size="sm"
											className="flex-1 sm:flex-none"
											onClick={() => handleAddToCart(item)}
										>
											<ShoppingBag
												className="mr-1.5 h-4 w-4"
												aria-hidden="true"
											/>
											Adicionar
										</Button>
										<Button
											variant="ghost"
											size="icon-sm"
											onClick={() =>
												handleRemove(item.id, item.collectableName)
											}
											disabled={removeItem.isPending}
											aria-label={`Remover ${item.collectableName} da wishlist`}
											className="text-destructive/70 hover:text-destructive"
										>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								</div>
							</div>
						))}
					</div>

					{/* Summary */}
					<div className="card-base mt-8 space-y-4 p-6">
						<h3 className="font-display italic text-lg font-semibold">
							Resumo
						</h3>
						<div className="space-y-2 text-sm">
							<div className="flex justify-between">
								<span className="text-muted-foreground">
									Subtotal ({totalPieces} {totalPieces === 1 ? "item" : "itens"})
								</span>
								<span className="font-medium">
									{formatCurrency(totalValue)}
								</span>
							</div>
							<div className="flex justify-between font-semibold text-primary">
								<span>Total estimado</span>
								<span>{formatCurrency(totalValue)}</span>
							</div>
						</div>
						<p className="text-center text-xs text-muted-foreground">
							Frete grátis acima de R$ 199 • Embalagem-presente inclusa 💌
						</p>
						<Button
							size="lg"
							className="w-full"
							onClick={handleAddAll}
							disabled={isAddingAll}
						>
							{isAddingAll ? (
								<Loader2
									className="mr-2 h-4 w-4 animate-spin"
									aria-hidden="true"
								/>
							) : (
								<ShoppingBag
									className="mr-2 h-4 w-4"
									aria-hidden="true"
								/>
							)}
							Adicionar tudo ao carrinho
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
