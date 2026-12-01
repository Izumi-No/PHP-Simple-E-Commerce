"use client";

import { cn } from "@/lib/utils";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.List>,
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
	<TabsPrimitive.List
		ref={ref}
		className={cn(
			"tabs-list-cottage flex gap-1 p-1 rounded-[var(--radius)] overflow-x-auto",
			className,
		)}
		{...props}
	/>
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Trigger>,
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
	<TabsPrimitive.Trigger
		ref={ref}
		className={cn(
			"tab-trigger-cottage btn-base h-8 px-4 text-sm rounded-[calc(var(--radius)-4px)]",
			"text-muted-foreground bg-transparent",
			"data-[state=active]:bg-card data-[state=active]:text-foreground",
			"data-[state=active]:shadow-[0_1px_4px_oklch(0_0_0/0.08)]",
			"hover:not([data-state=active]):text-foreground",
			"hover:not([data-state=active]):bg-[oklch(from_var(--card)_l_c_h/0.5)]",
			"focus-visible:ring-3 focus-visible:ring-ring/50",
			className,
		)}
		{...props}
	/>
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Content>,
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
	<TabsPrimitive.Content
		ref={ref}
		className={cn(
			"mt-4 ring-0 focus-visible:ring-ring/50 focus-visible:ring-3",
			"animate-fade-slide-up",
			className,
		)}
		{...props}
	/>
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
