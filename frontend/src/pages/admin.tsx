"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useShops } from "@/hooks/use-shops";
import { fetchUsers, fetchShops, fetchCollectables } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
	Activity,
	Boxes,
	ExternalLink,
	Package,
	Search,
	Store,
	Users,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

interface AdminStats {
	totalUsers: number;
	totalShops: number;
	totalCollectables: number;
	totalVariants: number;
}

async function fetchAdminStats(): Promise<AdminStats> {
	const [usersRes, shopsRes, collectablesRes] = await Promise.all([
		fetchUsers(),
		fetchShops(),
		fetchCollectables(),
	]);

	const totalVariants = collectablesRes.reduce(
		(sum, c) => sum + c.variantsCount,
		0,
	);

	return {
		totalUsers: usersRes.length,
		totalShops: shopsRes.length,
		totalCollectables: collectablesRes.length,
		totalVariants,
	};
}

export function AdminDashboardPage() {
	const [searchQuery, setSearchQuery] = useState("");
	const [activeTab, setActiveTab] = useState<"users" | "shops" | "overview">(
		"overview",
	);

	const handleTabChange = (value: string) => {
		setActiveTab(value as "users" | "shops" | "overview");
	};

	const { data: stats, isLoading: loadingStats } = useQuery({
		queryKey: ["admin", "stats"],
		queryFn: fetchAdminStats,
	});

	const { data: users, isLoading: loadingUsers } = useQuery({
		queryKey: ["admin", "users"],
		queryFn: fetchUsers,
	});

	const { data: shops, isLoading: loadingShops } = useShops();

	const filteredUsers =
		users?.filter(
			(u) =>
				u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				u.nickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
				u.email?.toLowerCase().includes(searchQuery.toLowerCase()),
		) ?? [];

	const statsCards = [
		{
			name: "Usuários",
			value: stats?.totalUsers ?? 0,
			icon: Users,
			color: "text-primary",
			bg: "bg-primary/10",
		},
		{
			name: "Lojas",
			value: stats?.totalShops ?? 0,
			icon: Store,
			color: "text-secondary",
			bg: "bg-secondary/10",
		},
		{
			name: "Colecionáveis",
			value: stats?.totalCollectables ?? 0,
			icon: Package,
			color: "text-accent",
			bg: "bg-accent/10",
		},
		{
			name: "Variantes",
			value: stats?.totalVariants ?? 0,
			icon: Activity,
			color: "text-green-600",
			bg: "bg-green-100 dark:bg-green-900/30",
		},
	];

	return (
		<DashboardLayout>
			<div className="space-y-6">
				{/* Header */}
				<div>
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="font-display italic text-3xl font-semibold text-foreground">
								Painel Administrativo
							</h1>
							<p className="text-muted-foreground mt-1">
								Gerencie usuários, lojas e monitore a plataforma.
							</p>
						</div>
						<Button variant="outline" asChild>
							<Link to="/admin/products">
								<Boxes className="mr-2 h-4 w-4" aria-hidden="true" />
								Produtos (legado)
							</Link>
						</Button>
					</div>
				</div>

				{/* Stats */}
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
											{loadingStats ? (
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
							</CardContent>
						</Card>
					))}
				</div>

				{/* Tabs */}
				<Tabs
					value={activeTab}
					onValueChange={handleTabChange}
					className="space-y-6"
				>
					<TabsList
						className="grid w-full grid-cols-3"
						role="tablist"
						aria-label="Seções do admin"
					>
						<TabsTrigger value="overview">
							<Activity className="mr-2 h-4 w-4" aria-hidden="true" />
							Visão Geral
						</TabsTrigger>
						<TabsTrigger value="users">
							<Users className="mr-2 h-4 w-4" aria-hidden="true" />
							Usuários
						</TabsTrigger>
						<TabsTrigger value="shops">
							<Store className="mr-2 h-4 w-4" aria-hidden="true" />
							Lojas
						</TabsTrigger>
					</TabsList>

					{/* Overview Tab */}
					<TabsContent value="overview">
						<Card>
							<CardHeader>
								<CardTitle className="font-display italic text-xl">
									Atividade Recente
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									{loadingStats ? (
										<div className="space-y-3">
											{Array.from({ length: 5 }).map((_, i) => (
												<div
													key={i}
													className="h-12 bg-muted animate-pulse rounded"
												/>
											))}
										</div>
									) : (
										<div className="text-center py-8 text-muted-foreground">
											<Activity
												className="h-12 w-12 mx-auto mb-4 opacity-30"
												aria-hidden="true"
											/>
											<p>
												Feed de atividade será implementado na próxima fase.
											</p>
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					{/* Users Tab */}
					<TabsContent value="users">
						<div className="space-y-4">
							<div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
								<div className="relative flex-1 sm:w-64">
									<Search
										className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										type="search"
										placeholder="Buscar usuários..."
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className="pl-10"
										aria-label="Buscar usuários"
									/>
								</div>
							</div>

							<div className="rounded-lg border border-border/50 overflow-hidden">
								{loadingUsers ? (
									<div className="p-6 space-y-4">
										{Array.from({ length: 5 }).map((_, i) => (
											<div
												key={i}
												className="flex items-center gap-4 animate-pulse"
											>
												<div className="h-10 w-10 bg-muted rounded-full" />
												<div className="flex-1 space-y-2">
													<div className="h-4 bg-muted rounded w-1/4" />
													<div className="h-3 bg-muted rounded w-1/3" />
												</div>
											</div>
										))}
									</div>
								) : filteredUsers.length === 0 ? (
									<div className="p-12 text-center">
										<Users
											className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4"
											aria-hidden="true"
										/>
										<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
											{searchQuery
												? "Nenhum usuário encontrado"
												: "Nenhum usuário cadastrado"}
										</h3>
									</div>
								) : (
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Usuário</TableHead>
												<TableHead>Email</TableHead>
												<TableHead>Loja</TableHead>
												<TableHead className="hidden md:table-cell">
													Criado em
												</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{filteredUsers.map((user) => (
												<TableRow key={user.id}>
													<TableCell className="flex items-center gap-3">
														<div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
															{user.name.charAt(0).toUpperCase()}
														</div>
														<div>
															<p className="font-medium text-foreground">
																{user.name}
															</p>
															<p className="text-xs text-muted-foreground">
																@{user.nickname}
															</p>
														</div>
													</TableCell>
													<TableCell className="text-muted-foreground">
														{user.email || "—"}
													</TableCell>
													<TableCell>
														{user.shopId ? (
															<Badge variant="outline" className="gap-1">
																<Store className="h-3 w-3" aria-hidden="true" />
																Tem loja
															</Badge>
														) : (
															<Badge variant="secondary">Sem loja</Badge>
														)}
													</TableCell>
													<TableCell className="hidden md:table-cell text-muted-foreground">
														{user.createdAt?.toLocaleDateString("pt-BR") || "—"}
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								)}
							</div>
						</div>
					</TabsContent>

					{/* Shops Tab */}
					<TabsContent value="shops">
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<h2 className="font-display italic text-xl font-semibold text-foreground">
									Lojas cadastradas
								</h2>
								<Badge variant="secondary">{shops?.length ?? 0}</Badge>
							</div>

							<div className="rounded-lg border border-border/50 overflow-hidden">
								{loadingShops ? (
									<div className="p-6 space-y-4">
										{Array.from({ length: 4 }).map((_, i) => (
											<div
												key={i}
												className="flex items-center gap-4 animate-pulse"
											>
												<div className="h-12 w-12 bg-muted rounded" />
												<div className="flex-1 space-y-2">
													<div className="h-4 bg-muted rounded w-1/4" />
													<div className="h-3 bg-muted rounded w-1/3" />
												</div>
											</div>
										))}
									</div>
								) : !shops || shops.length === 0 ? (
									<div className="p-12 text-center">
										<Store
											className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4"
											aria-hidden="true"
										/>
										<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
											Nenhuma loja cadastrada
										</h3>
									</div>
								) : (
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Loja</TableHead>
												<TableHead className="hidden md:table-cell">
													Dono (ID)
												</TableHead>
												<TableHead className="hidden md:table-cell">
													Criada em
												</TableHead>
												<TableHead className="text-right">Ações</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{shops.map((shop) => (
												<TableRow key={shop.id}>
													<TableCell>
														<div className="flex items-center gap-3">
															<div className="h-10 w-10 overflow-hidden rounded-[var(--radius)] bg-muted flex-shrink-0">
																{shop.banner ? (
																	<img
																		src={shop.banner}
																		alt=""
																		className="h-full w-full object-cover"
																	/>
																) : (
																	<div className="grid h-full w-full place-items-center text-muted-foreground/50">
																		<Store className="h-4 w-4" aria-hidden="true" />
																	</div>
																)}
															</div>
															<p className="font-medium text-foreground">
																{shop.name}
															</p>
														</div>
													</TableCell>
													<TableCell className="hidden md:table-cell font-mono text-xs text-muted-foreground">
														{shop.owner.slice(0, 8)}…
													</TableCell>
													<TableCell className="hidden md:table-cell text-muted-foreground">
														{shop.createdAt.toLocaleDateString("pt-BR")}
													</TableCell>
													<TableCell className="text-right">
														<Button variant="ghost" size="sm" asChild>
															<Link to={`/shop/${shop.id}`}>
																<ExternalLink
																	className="mr-1.5 h-3.5 w-3.5"
																	aria-hidden="true"
																/>
																Ver vitrine
															</Link>
														</Button>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								)}
							</div>
						</div>
					</TabsContent>
				</Tabs>
			</div>
		</DashboardLayout>
	);
}
