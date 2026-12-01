"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";
import type * as React from "react";

interface QuantityInputProps {
	value: number;
	onChange: (value: number) => void;
	min?: number;
	max?: number;
	className?: string;
	"aria-label"?: string;
}

export function QuantityInput({
	value,
	onChange,
	min = 1,
	max = 99,
	className,
	"aria-label": ariaLabel = "Quantidade",
}: QuantityInputProps) {
	const handleDecrement = () => {
		if (value > min) onChange(value - 1);
	};

	const handleIncrement = () => {
		if (value < max) onChange(value + 1);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newValue = Number.parseInt(e.target.value, 10);
		if (!Number.isNaN(newValue) && newValue >= min && newValue <= max) {
			onChange(newValue);
		}
	};

	const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
		const newValue = Number.parseInt(e.target.value, 10);
		if (Number.isNaN(newValue) || newValue < min) {
			onChange(min);
		} else if (newValue > max) {
			onChange(max);
		}
	};

	return (
		<div
			className={cn("flex items-center gap-1", className)}
			role="group"
			aria-label={ariaLabel}
		>
			<Button
				variant="outline"
				size="icon-sm"
				onClick={handleDecrement}
				disabled={value <= min}
				aria-label="Diminuir quantidade"
				className="text-muted-foreground hover:text-foreground"
			>
				<Minus className="h-4 w-4" aria-hidden="true" />
			</Button>
			<input
				type="number"
				value={value}
				onChange={handleChange}
				onBlur={handleBlur}
				min={min}
				max={max}
				className="w-12 h-8 text-center text-sm font-medium border border-border rounded-[var(--radius)] bg-input focus:outline-none focus:ring-2 focus:ring-ring/50"
				aria-label={ariaLabel}
				inputMode="numeric"
			/>
			<Button
				variant="outline"
				size="icon-sm"
				onClick={handleIncrement}
				disabled={value >= max}
				aria-label="Aumentar quantidade"
				className="text-muted-foreground hover:text-foreground"
			>
				<Plus className="h-4 w-4" aria-hidden="true" />
			</Button>
		</div>
	);
}
