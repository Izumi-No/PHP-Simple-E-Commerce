import { cn } from "@/lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

const badgeVariants = cva(
	"inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold",
	{
		variants: {
			variant: {
				default: "badge-new",
				new: "badge-new",
				popular: "badge-popular",
				limited: "badge-limited",
				sold: "badge-sold",
				secondary: "badge-secondary",
				outline: "badge-outline",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

export interface BadgeProps
	extends React.HTMLAttributes<HTMLSpanElement>,
		VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
	({ className, variant, ...props }, ref) => {
		return (
			<span
				ref={ref}
				className={cn(badgeVariants({ variant }), className)}
				{...props}
			/>
		);
	},
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
