"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchCollectables, fetchShopTags } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
	ArrowUpRight,
	DollarSign,
	Package,
	ShoppingBag,
	Tag,
} from "lucide-react";
import { Link } from "react-router-dom";

interface DashboardStats {
	totalCollectables: number;
	totalTags: number;
	totalOrders: number;
	totalRevenue: number;
	recentCollectables: Array<{
		id: string;
		name: string;
		price: number;
		image: string;
		variantsCount: number;
	}>;
}

async function fetchDashboardStats(shopId: string): Promise<DashboardStats> {
	const [collectablesRes, tagsRes] = await Promise.all([
		fetchCollectables({ shopId }),
		fetchShopTags(shopId),
	]);

	const collectables = collectablesRes;
	const totalCollectables = collectables.length;
	const totalTags = tagsRes.length;
	const totalRevenue = collectables.reduce(
		(sum, c) => sum + c.price * (c.variantsCount || 1),
		0,
	);

	return {
		totalCollectables,
		totalTags,
		totalOrders: 0, // Would come from orders API
		totalRevenue,
		recentCollectables: collectables.slice(0, 5).map((c) => ({
			id: c.id,
			name: c.name,
			price: c.price,
			image: c.image,
			variantsCount: c.variantsCount,
		})),
	};
}

export function DashboardPage() {
	const { user } = useAuth();
	const shopId = user?.shopId;

	const { data: stats, isLoading } = useQuery({
		queryKey: ["dashboard", "stats", shopId],
		queryFn: () => fetchDashboardStats(shopId!),
		enabled: !!shopId,
	});

	if (!shopId) {
		return (
			<DashboardLayout>
				<div className="text-center py-12">
					<Package
						className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4"
						aria-hidden="true"
					/>
					<h1 className="font-display italic text-2xl font-semibold text-foreground mb-2">
						Nenhuma loja encontrada
					</h1>
					<p className="text-muted-foreground mb-6 max-w-md mx-auto">
						Você precisa criar uma loja primeiro para acessar o painel.
					</p>
					<Button asChild>
						<Link to="/shop/create">Criar Loja ✨</Link>
					</Button>
				</div>
			</DashboardLayout>
		);
	}

	const statsCards = [
		{
			name: "Colecionáveis",
			value: stats?.totalCollectables ?? 0,
			icon: Package,
			color: "text-primary",
			bg: "bg-primary/10",
			href: "/dashboard/collectables",
		},
		{
			name: "Tags",
			value: stats?.totalTags ?? 0,
			icon: Tag,
			color: "text-secondary",
			bg: "bg-secondary/10",
			href: "/dashboard/tags",
		},
		{
			name: "Pedidos",
			value: stats?.totalOrders ?? 0,
			icon: ShoppingBag,
			color: "text-accent",
			bg: "bg-accent/10",
			href: "/dashboard/orders",
		},
		{
			name: "Receita",
			value: formatCurrency(stats?.totalRevenue ?? 0),
			icon: DollarSign,
			color: "text-green-600",
			bg: "bg-green-100 dark:bg-green-900/30",
			href: "/dashboard/analytics",
		},
	];

	return (
		<DashboardLayout>
			<div className="space-y-6">
				{/* Header */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div>
						<h1 className="font-display italic text-3xl font-semibold text-foreground">
							Painel da Loja
						</h1>
						<p className="text-muted-foreground mt-1">
							Gerencie seus colecionáveis, tags e acompanhe suas vendas.
						</p>
					</div>
					<div className="flex flex-wrap gap-2">
						<Button asChild variant="outline">
							<Link to="/dashboard/collectables/new">
								<Package className="mr-2 h-4 w-4" aria-hidden="true" />
								Novo Colecionável
							</Link>
						</Button>
						<Button asChild>
							<Link to="/dashboard/collectables">Ver Todos</Link>
						</Button>
					</div>
				</div>

				{/* Stats Grid */}
				<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
					{statsCards.map((stat) => (
						<Card key={stat.name}>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between gap-3">
									<div className="min-w-0">
										<p className="text-sm font-medium text-muted-foreground">
											{stat.name}
										</p>
										<p className="text-2xl font-bold text-foreground mt-1">
											{isLoading ? (
												<span className="h-8 w-24 bg-muted animate-pulse rounded" />
											) : (
												stat.value
											)}
										</p>
									</div>
									<div
										className={`${stat.bg} p-3 rounded-xl shrink-0`}
										aria-hidden="true"
									>
										<stat.icon className={cn("h-6 w-6", stat.color)} />
									</div>
								</div>
								<Button
									asChild
									variant="ghost"
									className="mt-4 w-full h-auto p-2 text-xs"
								>
									<Link to={stat.href}>
										<ArrowUpRight className="mr-1 h-3 w-3" aria-hidden="true" />
										Ver detalhes
									</Link>
								</Button>
							</CardContent>
						</Card>
					))}
				</div>

				{/* Recent Collectables */}
				<div>
					<div className="flex items-center justify-between mb-4">
						<h2 className="font-display italic text-xl font-semibold text-foreground">
							Colecionáveis Recentes
						</h2>
						<Button
							asChild
							variant="ghost"
							size="sm"
						>
							<Link to="/dashboard/collectables">
								Ver todos
								<ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
							</Link>
						</Button>
					</div>

					{isLoading ? (
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
							{Array.from({ length: 4 }).map((_, i) => (
								<Card key={i}>
									<CardContent className="pt-6">
										<div className="aspect-square bg-muted rounded-lg animate-pulse mb-3" />
										<div className="h-4 bg-muted rounded w-3/4 animate-pulse mb-2" />
										<div className="h-4 bg-muted rounded w-1/2 animate-pulse" />
									</CardContent>
								</Card>
							))}
						</div>
					) : stats && stats.recentCollectables.length > 0 ? (
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
							{stats.recentCollectables.map((item) => (
								<Card key={item.id}>
									<CardContent className="pt-6">
										<Link
											to={`/dashboard/collectables/${item.id}/edit`}
											className="block"
										>
											<div className="aspect-square bg-muted rounded-lg mb-3 relative overflow-hidden">
												<img
													src={item.image}
													alt={item.name}
													className="w-full h-full object-cover transition-transform hover:scale-105"
												/>
												<Badge
													className="absolute top-2 right-2"
													variant="outline"
												>
													{item.variantsCount} var.
												</Badge>
											</div>
											<h3 className="font-medium text-sm text-foreground line-clamp-1 mb-1">
												{item.name}
											</h3>
											<p className="text-sm font-semibold text-primary">
												{formatCurrency(item.price)}
											</p>
										</Link>
									</CardContent>
								</Card>
							))}
						</div>
					) : (
						<Card>
							<CardContent className="pt-6 pb-12 text-center">
								<Package
									className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4"
									aria-hidden="true"
								/>
								<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
									Nenhum colecionável ainda
								</h3>
								<p className="text-muted-foreground mb-4 max-w-xs mx-auto">
									Crie seu primeiro colecionável para começar a vender.
								</p>
								<Button asChild>
									<Link to="/dashboard/collectables/new">
										Criar Colecionável ✨
									</Link>
								</Button>
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</DashboardLayout>
	);
}
