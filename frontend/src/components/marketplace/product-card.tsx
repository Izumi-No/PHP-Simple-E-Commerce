"use client";

import { useCart } from "@/components/providers/cart-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";
import { toast } from "@/hooks/use-toast";
import type { CollectableListItem } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

interface ProductCardProps {
	product: CollectableListItem;
	delay?: number;
}

export function ProductCard({ product, delay = 0 }: ProductCardProps) {
	const { addItem } = useCart();
	const { user } = useAuth();
	const navigate = useNavigate();
	const stock = product.stock;
	const soldOut = stock !== undefined && stock <= 0;

	const handleAddToCart = async (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();

		if (soldOut) return;

		if (!user) {
			toast({
				title: "Entre para adicionar 💌",
				description: "Sua caixinha fica salva na sua conta.",
			});
			navigate("/login");
			return;
		}

		try {
			await addItem({ collectableId: product.id, quantity: 1 });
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

	const badgeClass = product.badge
		? product.badge.toLowerCase().includes("limit")
			? "limited"
			: product.badge.toLowerCase().includes("popular") ||
					product.badge.toLowerCase().includes("amado")
				? "popular"
				: "new"
		: "new";

	return (
		<article
			className={cn(
				"group display-case flex flex-col overflow-hidden animate-prize-pop",
				"bg-card border border-border rounded-[var(--radius)] shadow-sm",
				"transition-all duration-300 hover:shadow-lg hover:-translate-y-1",
			)}
			style={{ animationDelay: `${delay * 50}ms` }}
		>
			<Link
				to={`/product/${product.id}`}
				className="relative block aspect-square overflow-hidden rounded-t-[var(--radius)] bg-muted"
			>
				{product.image ? (
					<img
						src={product.image}
						alt={product.name}
						loading="lazy"
						className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
					/>
				) : (
					<div className="grid h-full w-full place-items-center bg-muted/50 text-muted-foreground/30">
						<ShoppingBag
							className="size-10"
							strokeWidth={1.5}
							aria-hidden="true"
						/>
					</div>
				)}

				{product.badge && (
					<Badge
						variant={badgeClass as any}
						className="absolute top-3 left-3 z-10"
					>
						{product.badge}
					</Badge>
				)}

				{soldOut && (
					<div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
						<Badge variant="sold" className="text-sm px-3 py-1">
							Esgotado
						</Badge>
					</div>
				)}

				<div className="pointer-events-none absolute inset-0 rounded-t-[var(--radius)] border-2 border-transparent transition-all duration-300 group-hover:border-primary/40 group-hover:shadow-[0_0_20px_oklch(from_var(--primary)_l_c_h/0.3)]" />
			</Link>

			<div className="flex flex-1 flex-col gap-3 p-4">
				<h3 className="font-display italic font-semibold text-foreground line-clamp-1">
					<Link
						to={`/product/${product.id}`}
						className="transition-colors hover:text-primary focus-visible:text-primary"
					>
						{product.name}
					</Link>
				</h3>

				{product.description && (
					<p className="line-clamp-2 text-sm text-muted-foreground">
						{product.description}
					</p>
				)}

				{product.rating && (
					<Rating value={product.rating} showValue size="sm" />
				)}

				<div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-border/50">
					<span className="inline-flex items-baseline gap-2">
						<span className="font-display italic text-lg font-semibold text-primary">
							{formatCurrency(product.price)}
						</span>
					</span>

					<Button
						type="button"
						onClick={handleAddToCart}
						disabled={soldOut}
						aria-label={
							soldOut ? "Esgotado" : `Adicionar ${product.name} ao carrinho`
						}
						size="sm"
						className="cursor-pointer"
					>
						<ShoppingBag className="h-4 w-4" aria-hidden="true" />
						{soldOut ? "Esgotado" : "Quero este"}
					</Button>
				</div>
			</div>
		</article>
	);
}
