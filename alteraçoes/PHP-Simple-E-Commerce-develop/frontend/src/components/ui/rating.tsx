"use client";

import { cn } from "@/lib/utils";
import type * as React from "react";

interface RatingProps {
	value: number;
	max?: number;
	size?: "sm" | "md" | "lg";
	showValue?: boolean;
	className?: string;
	interactive?: boolean;
	onChange?: (value: number) => void;
}

const starSizes = {
	sm: "h-3 w-3",
	md: "h-4 w-4",
	lg: "h-5 w-5",
};

const Star = ({
	filled,
	size = "md",
	className,
}: { filled: boolean; size?: "sm" | "md" | "lg"; className?: string }) => (
	<svg
		className={cn(
			starSizes[size],
			"rating-star",
			filled && "filled",
			className,
		)}
		viewBox="0 0 24 24"
		fill={filled ? "currentColor" : "none"}
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-5-4.87 6.26-3.01L12 2z" />
	</svg>
);

export function Rating({
	value,
	max = 5,
	size = "md",
	showValue = false,
	className,
	interactive = false,
	onChange,
}: RatingProps) {
	const stars = Array.from({ length: max }, (_, i) => i + 1);
	const fullStars = Math.floor(value);
	const hasHalf = value % 1 >= 0.5;

	const handleClick = (starValue: number) => {
		if (interactive && onChange) {
			onChange(starValue);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent, starValue: number) => {
		if (!interactive || !onChange) return;
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			onChange(starValue);
		} else if (e.key === "ArrowRight" && starValue < max) {
			e.preventDefault();
			onChange(starValue + 1);
		} else if (e.key === "ArrowLeft" && starValue > 1) {
			e.preventDefault();
			onChange(starValue - 1);
		}
	};

	return (
		<div
			className={cn("inline-flex items-center gap-1", className)}
			role={interactive ? "radiogroup" : "img"}
			aria-label={
				interactive ? `Avaliação: ${value} de ${max} estrelas` : undefined
			}
			aria-readonly={!interactive}
		>
			{stars.map((star) => {
				let filled = false;
				if (star <= fullStars) {
					filled = true;
				} else if (star === fullStars + 1 && hasHalf) {
					filled = true;
				}

				return (
					<button
						key={star}
						type="button"
						onClick={() => handleClick(star)}
						onKeyDown={(e) => handleKeyDown(e, star)}
						disabled={!interactive}
						className={cn(
							"p-0.5 transition-colors",
							interactive &&
								"hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring/50 rounded",
							!interactive && "pointer-events-none",
						)}
						aria-label={`${star} estrela${star !== 1 ? "s" : ""}`}
						aria-checked={interactive ? star === Math.round(value) : undefined}
						role={interactive ? "radio" : undefined}
						tabIndex={interactive ? 0 : -1}
					>
						<Star filled={filled} size={size} />
					</button>
				);
			})}
			{showValue && (
				<span className="ml-1.5 text-xs text-muted-foreground font-medium">
					{value.toFixed(1)}
				</span>
			)}
		</div>
	);
}
