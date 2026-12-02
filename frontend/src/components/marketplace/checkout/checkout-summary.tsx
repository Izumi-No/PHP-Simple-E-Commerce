"use client";

import type { CartItem } from "@/components/providers/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { Gift, Package } from "lucide-react";

interface CheckoutSummaryProps {
	items: CartItem[];
	subtotal: number;
	shippingPrice: number | null;
	shippingLabel?: string | null;
	total: number;
	freeShippingThreshold?: number;
}

export function CheckoutSummary({
	items,
	subtotal,
	shippingPrice,
	shippingLabel,
	total,
	freeShippingThreshold = 199,
}: CheckoutSummaryProps) {
	const remainingForFreeShipping = Math.max(
		0,
		freeShippingThreshold - subtotal,
	);

	return (
		<aside
			className="card-base p-5 lg:sticky lg:top-6"
			aria-label="Resumo da sua caixinha"
		>
			<h2 className="font-display text-lg italic font-semibold text-foreground">
				Sua caixinha
			</h2>
			<p className="mt-1 text-sm text-muted-foreground">
				{items.length} peça{items.length !== 1 ? "s" : ""} guardada
				{items.length !== 1 ? "s" : ""} pra você
			</p>

			<ul className="mt-4 space-y-3 border-t border-border pt-4">
				{items.map((item) => (
					<li key={item.id} className="flex gap-3">
						{item.image ? (
							<img
								src={item.image}
								alt={item.name}
								loading="lazy"
								className="h-14 w-14 flex-shrink-0 rounded-lg border border-border object-cover"
							/>
						) : (
							<span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
								<Package
									className="h-5 w-5 text-muted-foreground"
									aria-hidden="true"
								/>
							</span>
						)}
						<div className="min-w-0 flex-1">
							<p className="truncate text-sm font-medium text-foreground">
								{item.name}
							</p>
							{item.variantName && (
								<p className="truncate text-xs text-muted-foreground">
									{item.variantName}
								</p>
							)}
							<p className="text-xs text-muted-foreground">
								{item.quantity} × {formatCurrency(item.price)}
							</p>
						</div>
						<p className="text-sm font-semibold text-foreground">
							{formatCurrency(item.price * item.quantity)}
						</p>
					</li>
				))}
			</ul>

			<dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
				<div className="flex items-center justify-between">
					<dt className="text-muted-foreground">Subtotal</dt>
					<dd className="font-medium text-foreground">
						{formatCurrency(subtotal)}
					</dd>
				</div>
				<div className="flex items-center justify-between">
					<dt className="text-muted-foreground">Frete</dt>
					<dd className="font-medium text-foreground">
						{shippingPrice === null ? (
							<span className="text-muted-foreground">a calcular</span>
						) : shippingPrice === 0 ? (
							<span className="text-secondary">Grátis</span>
						) : (
							formatCurrency(shippingPrice)
						)}
					</dd>
				</div>
				{shippingLabel && (
					<div className="flex items-center justify-between gap-4">
						<dt className="text-muted-foreground">Envio</dt>
						<dd className="text-right text-xs text-muted-foreground">
							{shippingLabel}
						</dd>
					</div>
				)}
				<div className="flex items-center justify-between border-t border-border pt-3">
					<dt className="font-display text-base italic font-semibold text-foreground">
						Total
					</dt>
					<dd className="font-display text-lg italic font-semibold text-primary">
						{formatCurrency(total)}
					</dd>
				</div>
			</dl>

			{remainingForFreeShipping > 0 ? (
				<p className="mt-4 rounded-[var(--radius)] bg-secondary/15 px-3 py-2 text-xs text-secondary-foreground">
					Faltam {formatCurrency(remainingForFreeShipping)} para o frete grátis
					da entrega fofa ✿
				</p>
			) : (
				<p className="mt-4 rounded-[var(--radius)] bg-secondary/15 px-3 py-2 text-xs text-secondary-foreground">
					Você ganhou frete grátis na entrega fofa ✿
				</p>
			)}

			<p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
				<Gift className="h-3.5 w-3.5" aria-hidden="true" />
				Embalagem-presente, laço e cartão de gratidão inclusos 💌
			</p>
		</aside>
	);
}
