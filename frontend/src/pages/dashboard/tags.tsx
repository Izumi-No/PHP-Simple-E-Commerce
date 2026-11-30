"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCreateTag, useDeleteTag, useShopTags } from "@/hooks/use-shops";
import { toast } from "@/hooks/use-toast";
import { Loader2, Plus, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export function TagsDashboardPage() {
	const { user } = useAuth();
	const shopId = user?.shopId;
	const [newTagName, setNewTagName] = useState("");

	const { data: tags, isLoading } = useShopTags(shopId || "");
	const createMutation = useCreateTag();
	const deleteMutation = useDeleteTag();

	const handleCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!shopId || !newTagName.trim()) return;

		try {
			await createMutation.mutateAsync({
				shopId,
				data: { name: newTagName.trim() },
			});
			toast({
				title: "Tag criada!",
				description: `"${newTagName}" adicionada à sua loja`,
			});
			setNewTagName("");
		} catch (error: any) {
			const message = error.response?.data?.error || "Erro ao criar tag";
			toast({ title: "Erro", description: message, variant: "destructive" });
		}
	};

	const handleDelete = async (tagId: string, tagName: string) => {
		if (!shopId) return;
		if (!confirm(`Excluir a tag "${tagName}"?`)) return;

		try {
			await deleteMutation.mutateAsync({ shopId, tagId });
			toast({ title: "Excluída", description: "Tag removida com sucesso" });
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
					<Tag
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
			<div className="space-y-6 max-w-2xl">
				{/* Header */}
				<div>
					<h1 className="font-display italic text-3xl font-semibold text-foreground">
						Tags da Loja
					</h1>
					<p className="text-muted-foreground mt-1">
						Organize seus colecionáveis com tags personalizadas.
					</p>
				</div>

				{/* Create Tag Form */}
				<Card>
					<CardHeader>
						<CardTitle className="font-display italic text-xl">
							Nova Tag
						</CardTitle>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleCreate} className="flex gap-2">
							<div className="relative flex-1">
								<Tag
									className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
									aria-hidden="true"
								/>
								<Input
									value={newTagName}
									onChange={(e) => setNewTagName(e.target.value)}
									placeholder="Ex: edição limitada, promoção, natal..."
									className="pl-10"
									disabled={createMutation.isPending}
									maxLength={50}
									aria-label="Nome da tag"
								/>
							</div>
							<Button
								type="submit"
								disabled={createMutation.isPending || !newTagName.trim()}
							>
								{createMutation.isPending ? (
									<>
										<Loader2
											className="mr-2 h-4 w-4 animate-spin"
											aria-hidden="true"
										/>
										Criando...
									</>
								) : (
									<>
										<Plus className="mr-2 h-4 w-4" aria-hidden="true" />
										Adicionar
									</>
								)}
							</Button>
						</form>
						<p className="mt-2 text-xs text-muted-foreground">
							Tags ajudam clientes a filtrar produtos. Máximo 50 caracteres.
						</p>
					</CardContent>
				</Card>

				{/* Tags List */}
				<Card>
					<CardHeader>
						<CardTitle className="font-display italic text-xl">
							Tags Existentes ({tags?.length ?? 0})
						</CardTitle>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<div className="flex flex-wrap gap-2">
								{Array.from({ length: 6 }).map((_, i) => (
									<Badge
										key={i}
										variant="outline"
										className="animate-pulse h-8 w-24"
									/>
								))}
							</div>
						) : tags && tags.length > 0 ? (
							<div className="flex flex-wrap gap-2">
								{tags.map((tag) => (
									<Badge
										key={tag.id}
										variant="outline"
										className="gap-1.5 px-3 py-1.5"
									>
										{tag.name}
										<Button
											variant="ghost"
											size="icon"
											className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
											onClick={() => handleDelete(tag.id, tag.name)}
											disabled={deleteMutation.isPending}
											aria-label={`Excluir tag ${tag.name}`}
										>
											<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
										</Button>
									</Badge>
								))}
							</div>
						) : (
							<div className="text-center py-8">
								<Tag
									className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3"
									aria-hidden="true"
								/>
								<p className="text-muted-foreground">
									Nenhuma tag criada ainda
								</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Usage Guide */}
				<Card className="bg-muted/30 border-border/50">
					<CardContent className="pt-6">
						<h3 className="font-medium text-foreground mb-3">Como usar tags</h3>
						<ul className="space-y-2 text-sm text-muted-foreground">
							<li className="flex items-start gap-2">
								•{" "}
								<span>
									Crie tags como <strong>"edição limitada"</strong>,{" "}
									<strong>"promoção"</strong>, <strong>"natal"</strong>
								</span>
							</li>
							<li className="flex items-start gap-2">
								•{" "}
								<span>
									No cadastro do colecionável, associe as tags relevantes
								</span>
							</li>
							<li className="flex items-start gap-2">
								• <span>Clientes podem filtrar por tag na vitrine da loja</span>
							</li>
							<li className="flex items-start gap-2">
								• <span>Tags são exclusivas da sua loja (não globais)</span>
							</li>
						</ul>
					</CardContent>
				</Card>
			</div>
		</DashboardLayout>
	);
}
