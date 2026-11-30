"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	useCollectables,
	useDeleteCollectable,
} from "@/hooks/use-collectables";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import {
	Edit,
	Eye,
	Filter,
	MoreHorizontal,
	Package,
	Plus,
	Search,
	Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

export function CollectablesDashboardPage() {
	const { user } = useAuth();
	const shopId = user?.shopId ?? "";
	const [searchQuery, setSearchQuery] = useState("");

	const deleteMutation = useDeleteCollectable();

	const { data: collectables, isLoading } = useCollectables({ shopId });

	const filteredCollectables = useMemo(() => {
		if (!collectables) return [];
		return collectables.filter((c) => {
			const matchesSearch =
				searchQuery === "" ||
				c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				c.description.toLowerCase().includes(searchQuery.toLowerCase());

			return matchesSearch;
		});
	}, [collectables, searchQuery]);

	const handleDelete = async (id: string, name: string) => {
		if (!confirm(`Tem certeza que deseja excluir "${name}"?`)) return;

		try {
			await deleteMutation.mutateAsync(id);
			toast({
				title: "Excluído",
				description: "Colecionável removido com sucesso",
			});
		} catch (error: any) {
			toast({
				title: "Erro",
				description: error.response?.data?.error || "Erro ao excluir",
				variant: "destructive",
			});
		}
	};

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
					<Button asChild>
						<Link to="/shop/create">Criar Loja</Link>
					</Button>
				</div>
			</DashboardLayout>
		);
	}

	return (
		<DashboardLayout>
			<div className="space-y-6">
				{/* Header */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div>
						<h1 className="font-display italic text-3xl font-semibold text-foreground">
							Colecionáveis
						</h1>
						<p className="text-muted-foreground mt-1">
							Gerencie seus produtos: edite, veja variantes, controle estoque.
						</p>
					</div>
					<Button asChild>
						<Link to="/dashboard/collectables/new">
							<Plus className="mr-2 h-4 w-4" aria-hidden="true" />
							Novo Colecionável
						</Link>
					</Button>
				</div>

				{/* Search & Filters */}
				<div className="flex flex-col sm:flex-row gap-4">
					<div className="relative flex-1">
						<Search
							className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							type="search"
							placeholder="Buscar por nome ou descrição..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="pl-10"
							aria-label="Buscar colecionáveis"
						/>
					</div>
					<div className="flex items-center gap-2">
						<Button variant="outline" size="icon" aria-label="Filtros">
							<Filter className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>
				</div>

				{/* Table */}
				<div className="rounded-lg border border-border/50 overflow-hidden">
					{isLoading ? (
						<div className="p-6 space-y-4">
							{Array.from({ length: 5 }).map((_, i) => (
								<div key={i} className="flex items-center gap-4 animate-pulse">
									<div className="h-12 w-12 bg-muted rounded-lg" />
									<div className="flex-1 space-y-2">
										<div className="h-4 bg-muted rounded w-1/4" />
										<div className="h-3 bg-muted rounded w-1/3" />
									</div>
									<div className="h-8 bg-muted rounded w-20" />
								</div>
							))}
						</div>
					) : filteredCollectables.length === 0 ? (
						<div className="p-12 text-center">
							<Package
								className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4"
								aria-hidden="true"
							/>
							<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
								{searchQuery
									? "Nenhum resultado encontrado"
									: "Nenhum colecionável ainda"}
							</h3>
							<p className="text-muted-foreground mb-4 max-w-xs mx-auto">
								{searchQuery
									? "Tente ajustar sua busca."
									: "Crie seu primeiro colecionável para começar a vender."}
							</p>
							{!searchQuery && (
								<Button asChild>
									<Link to="/dashboard/collectables/new">
										Criar Colecionável ✨
									</Link>
								</Button>
							)}
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Produto</TableHead>
									<TableHead className="hidden md:table-cell">
										Variantes
									</TableHead>
									<TableHead className="hidden lg:table-cell">Preço</TableHead>
									<TableHead className="text-right">Ações</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredCollectables.map((item) => (
									<TableRow key={item.id}>
										<TableCell className="flex items-center gap-3">
											<div className="h-12 w-12 rounded-lg bg-muted overflow-hidden flex-shrink-0">
												<img
													src={item.image}
													alt={item.name}
													className="w-full h-full object-cover"
												/>
											</div>
											<div>
												<Link
													to={`/dashboard/collectables/${item.id}/edit`}
													className="font-medium text-foreground hover:text-primary transition-colors"
												>
													{item.name}
												</Link>
												<p className="text-xs text-muted-foreground truncate max-w-xs">
													{item.description}
												</p>
											</div>
										</TableCell>
										<TableCell className="hidden md:table-cell">
											<Badge variant="outline">
												{item.variantsCount} variante
												{item.variantsCount !== 1 ? "s" : ""}
											</Badge>
										</TableCell>
										<TableCell className="hidden lg:table-cell font-medium text-foreground">
											{formatCurrency(item.price)}
										</TableCell>
										<TableCell className="text-right">
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8"
														aria-label="Mais ações"
													>
														<MoreHorizontal
															className="h-4 w-4"
															aria-hidden="true"
														/>
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end">
													<DropdownMenuItem asChild>
														<Link
															to={`/dashboard/collectables/${item.id}/edit`}
															className="flex items-center gap-2"
														>
															<Edit className="h-4 w-4" aria-hidden="true" />
															Editar
														</Link>
													</DropdownMenuItem>
													<DropdownMenuItem asChild>
														<Link
															to={`/product/${item.id}`}
															target="_blank"
															className="flex items-center gap-2"
														>
															<Eye className="h-4 w-4" aria-hidden="true" />
															Ver na loja
														</Link>
													</DropdownMenuItem>
													<DropdownMenuItem
														onClick={() => handleDelete(item.id, item.name)}
														className="text-destructive focus:text-destructive flex items-center gap-2"
														disabled={deleteMutation.isPending}
													>
														<Trash2 className="h-4 w-4" aria-hidden="true" />
														Excluir
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</div>

				{/* Pagination placeholder */}
				<div className="flex items-center justify-between">
					<p className="text-sm text-muted-foreground">
						Mostrando {filteredCollectables.length} de{" "}
						{collectables?.length ?? 0} colecionáveis
					</p>
					<Button variant="outline" disabled>
						Próxima página
					</Button>
				</div>
			</div>
		</DashboardLayout>
	);
}
