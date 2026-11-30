"use client";

import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { QuantityInput } from "@/components/ui/quantity-input";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";

export function CartSheet() {
	const {
		items,
		removeItem,
		updateQuantity,
		getSubtotal,
		getTotalItems,
		isOpen,
		setIsOpen,
		isAuthenticated,
		isLoading,
	} = useCart();

	const totalItems = getTotalItems();
	const subtotal = getSubtotal();

	if (!isAuthenticated) {
		return (
			<Sheet open={isOpen} onOpenChange={setIsOpen}>
				<SheetContent side="right" className="w-full max-w-sm">
					<SheetHeader>
						<SheetTitle>Sua caixinha ✿</SheetTitle>
						<SheetDescription>
							Entre na sua conta para salvar e ver seus itens.
						</SheetDescription>
					</SheetHeader>

					<div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
						<ShoppingBag
							className="mb-4 h-16 w-16 text-muted-foreground/30"
							aria-hidden="true"
						/>
						<h3 className="mb-2 font-display italic text-lg font-semibold text-foreground">
							Sua caixinha fica na sua conta
						</h3>
						<p className="mb-6 max-w-xs text-sm text-muted-foreground">
							Entre para adicionar colecionáveis e continuar de onde parou.
						</p>
						<Button asChild className="w-full" size="lg">
							<Link to="/login" onClick={() => setIsOpen(false)}>
								Entrar na minha conta
							</Link>
						</Button>
					</div>
				</SheetContent>
			</Sheet>
		);
	}

	if (isLoading) {
		return (
			<Sheet open={isOpen} onOpenChange={setIsOpen}>
				<SheetContent side="right" className="w-full max-w-sm">
					<SheetHeader>
						<SheetTitle>Sua caixinha ✿</SheetTitle>
						<SheetDescription>Carregando seus itens...</SheetDescription>
					</SheetHeader>
					<div className="flex-1 space-y-4 p-4" aria-busy="true">
						{Array.from({ length: 3 }).map((_, index) => (
							<div
								key={index}
								className="flex gap-3 rounded-[var(--radius)] border border-border/50 p-3"
							>
								<div className="h-20 w-20 animate-pulse rounded-lg bg-muted" />
								<div className="flex-1 space-y-3">
									<div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
									<div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
								</div>
							</div>
						))}
					</div>
				</SheetContent>
			</Sheet>
		);
	}

	if (items.length === 0) {
		return (
			<Sheet open={isOpen} onOpenChange={setIsOpen}>
				<SheetContent side="right" className="w-full max-w-sm">
					<SheetHeader>
						<SheetTitle>Sua caixinha ✿</SheetTitle>
						<SheetDescription>
							{totalItems > 0
								? `${totalItems} peça${totalItems !== 1 ? "s" : ""} selecionada${totalItems !== 1 ? "s" : ""}`
								: "Nada por enquanto... vem escolher algo fofo!"}
						</SheetDescription>
					</SheetHeader>

					<div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
						<ShoppingBag
							className="h-16 w-16 text-muted-foreground/30 mb-4"
							aria-hidden="true"
						/>
						<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
							Sua caixinha está vazia
						</h3>
						<p className="text-sm text-muted-foreground mb-6 max-w-xs">
							Explore nossos colecionáveis artesanais e encontre algo que faça
							seu coração bater mais forte.
						</p>
						<Button
							onClick={() => setIsOpen(false)}
							className="w-full"
							size="lg"
						>
							<Heart className="h-4 w-4 mr-2" aria-hidden="true" />
							Continuar comprando
						</Button>
					</div>

					<SheetFooter>
						<Button
							variant="ghost"
							onClick={() => setIsOpen(false)}
							className="w-full"
						>
							Fechar
						</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		);
	}

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<SheetContent side="right" className="w-full max-w-sm flex flex-col">
				<SheetHeader>
					<div className="flex items-center justify-between">
						<div>
							<SheetTitle>Sua caixinha ✿</SheetTitle>
							<SheetDescription>
								{totalItems} peça{totalItems !== 1 ? "s" : ""} •{" "}
								{formatCurrency(subtotal)}
							</SheetDescription>
						</div>
						<Button
							variant="ghost"
							size="icon"
							onClick={() => setIsOpen(false)}
							aria-label="Fechar carrinho"
						>
							<X className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>
				</SheetHeader>

				<div className="flex-1 overflow-y-auto p-4 space-y-4">
					{items.map((item) => (
						<div
							key={item.id}
							className="flex gap-3 p-3 bg-muted/30 rounded-[var(--radius)] border border-border/50"
						>
							{item.image && (
								<img
									src={item.image}
									alt={item.name}
									className="h-20 w-20 object-cover rounded-lg flex-shrink-0"
									loading="lazy"
								/>
							)}
							<div className="flex-1 min-w-0 flex flex-col justify-between">
								<div>
									<h4 className="truncate font-display italic font-medium text-foreground">
										{item.name}
									</h4>
									{(item.variantName || item.variantCondition) && (
										<p className="truncate text-xs text-muted-foreground">
											{[item.variantName, item.variantCondition]
												.filter(Boolean)
												.join(" • ")}
										</p>
									)}
									<p className="text-sm font-semibold text-primary">
										{formatCurrency(item.price)}
									</p>
								</div>
								<div className="flex items-center justify-between mt-2">
									<QuantityInput
										value={item.quantity}
										onChange={(qty) => updateQuantity(item.id, qty)}
										min={1}
										max={99}
										aria-label={`Quantidade de ${item.name}`}
									/>
									<Button
										variant="ghost"
										size="icon-sm"
										onClick={() => removeItem(item.id)}
										aria-label={`Remover ${item.name} do carrinho`}
										className="text-destructive/70 hover:text-destructive"
									>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</Button>
								</div>
							</div>
						</div>
					))}
				</div>

				<div className="border-t border-border p-4 space-y-4">
					<div className="flex items-center justify-between">
						<span className="font-display italic font-semibold text-lg">
							Subtotal
						</span>
						<span className="font-display italic font-semibold text-lg text-primary">
							{formatCurrency(subtotal)}
						</span>
					</div>

					<div className="text-xs text-muted-foreground text-center">
						Frete grátis acima de R$ 199 • Embalagem-presente inclusa 💌
					</div>

					<Button
						size="lg"
						className="w-full"
						onClick={() => {
							toast({
								title: "Em breve! 💕",
								description: "O checkout está sendo preparado com carinho.",
							});
						}}
					>
						<ShoppingBag className="h-4 w-4 mr-2" aria-hidden="true" />
						Finalizar compra
					</Button>

					<Button
						variant="outline"
						className="w-full"
						onClick={() => setIsOpen(false)}
					>
						Continuar comprando
					</Button>
				</div>
			</SheetContent>
		</Sheet>
	);
}
