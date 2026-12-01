"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
	return (
		<div
			className={cn(
				"skeleton animate-shimmer rounded-[var(--radius)]",
				className,
			)}
			{...props}
		/>
	);
}
