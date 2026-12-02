"use client";

import type { ShippingOption } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { MapPin, Truck, Zap } from "lucide-react";

interface ShippingOptionsProps {
	options: ShippingOption[];
	value: string;
	onChange: (method: string) => void;
}

const ICONS: Record<string, typeof Truck> = {
	retirada: MapPin,
	pac: Truck,
	expresso: Zap,
};

export function ShippingOptions({
	options,
	value,
	onChange,
}: ShippingOptionsProps) {
	return (
		<fieldset className="mt-4">
			<legend className="text-sm font-medium text-foreground">
				Como você quer receber?
			</legend>

			<div className="mt-2 space-y-2">
				{options.map((option) => {
					const Icon = ICONS[option.id] ?? Truck;
					const selected = option.id === value;

					return (
						<label
							key={option.id}
							className={`flex cursor-pointer items-center gap-3 rounded-[var(--radius)] border p-3 transition-colors ${
								selected
									? "border-primary bg-primary/8"
									: "border-border bg-card hover:border-primary/40"
							}`}
						>
							<input
								type="radio"
								name="shipping_method"
								value={option.id}
								checked={selected}
								onChange={() => onChange(option.id)}
								className="h-4 w-4 accent-primary"
							/>
							<span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-muted text-primary">
								<Icon className="h-4 w-4" aria-hidden="true" />
							</span>
							<span className="min-w-0 flex-1">
								<span className="block text-sm font-medium text-foreground">
									{option.name}
								</span>
								<span className="block text-xs text-muted-foreground">
									{option.prazo_label}
								</span>
							</span>
							<span className="text-sm font-semibold text-foreground">
								{option.free ? (
									<span className="text-secondary">Grátis</span>
								) : (
									formatCurrency(option.price)
								)}
							</span>
						</label>
					);
				})}
			</div>
		</fieldset>
	);
}
