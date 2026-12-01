"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDeleteShop, useMyShop, useUpdateShop } from "@/hooks/use-shops";
import { toast } from "@/hooks/use-toast";
import { AlertTriangle, Image, Loader2, Save, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

export function SettingsDashboardPage() {
	const { user, logout, refresh } = useAuth();
	const shopId = user?.shopId;

	const { data: shop, isLoading } = useMyShop();
	const updateMutation = useUpdateShop();
	const deleteMutation = useDeleteShop();

	const [bannerPreview, setBannerPreview] = useState<string | null>(null);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

	const {
		register,
		handleSubmit,
		setValue,
		reset,
		formState: { errors },
	} = useForm<{
		name: string;
		banner: string;
	}>({
		defaultValues: {
			name: "",
			banner: "",
		},
	});

	// Load shop data
	useEffect(() => {
		if (shop && !isLoading) {
			reset({
				name: shop.name,
				banner: shop.banner || "",
			});
			if (shop.banner) setBannerPreview(shop.banner);
		}
	}, [shop, isLoading, reset]);

	const onSubmit = async (data: { name: string; banner: string }) => {
		if (!shopId) return;

		try {
			await updateMutation.mutateAsync({
				id: shopId,
				data: {
					name: data.name.trim(),
					banner: data.banner.trim() || null,
				},
			});
			toast({ title: "Salvo!", description: "Configurações atualizadas" });
			await refresh();
		} catch (error: any) {
			const message =
				error.response?.data?.errors?.[0]?.message ||
				error.response?.data?.error ||
				"Erro ao salvar";
			toast({ title: "Erro", description: message, variant: "destructive" });
		}
	};

	const handleBannerChange = (url: string) => {
		setValue("banner", url);
		if (url.trim()) {
			setBannerPreview(url);
		} else {
			setBannerPreview(null);
		}
	};

	const handleDelete = async () => {
		if (!shopId) return;

		try {
			await deleteMutation.mutateAsync(shopId);
			toast({
				title: "Loja excluída",
				description: "Sua loja foi removida permanentemente",
			});
			await logout();
		} catch (error: any) {
			toast({
				title: "Erro",
				description: error.response?.data?.error || "Erro ao excluir",
				variant: "destructive",
			});
		} finally {
			setShowDeleteConfirm(false);
		}
	};

	if (!shopId) {
		return (
			<DashboardLayout>
				<div className="text-center py-12">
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
			<div className="max-w-3xl space-y-6">
				{/* Header */}
				<div>
					<h1 className="font-display italic text-3xl font-semibold text-foreground">
						Configurações da Loja
					</h1>
					<p className="text-muted-foreground mt-1">
						Gerencie nome, banner e configurações gerais da sua loja.
					</p>
				</div>

				{/* Shop Info */}
				<Card>
					<CardHeader>
						<CardTitle className="font-display italic text-xl">
							Informações da Loja
						</CardTitle>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
							<div>
								<label
									htmlFor="name"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Nome da Loja <span className="text-destructive">*</span>
								</label>
								<Input
									id="name"
									{...register("name", {
										required: "Nome é obrigatório",
										minLength: { value: 2, message: "Mínimo 2 caracteres" },
										maxLength: { value: 255, message: "Máximo 255 caracteres" },
									})}
									placeholder="Ex: Cantinho da Lu"
									disabled={updateMutation.isPending}
									aria-invalid={!!errors.name}
									aria-describedby={errors.name ? "name-error" : undefined}
								/>
								{errors.name && (
									<p
										id="name-error"
										className="mt-1 text-sm text-destructive"
										role="alert"
									>
										{errors.name.message}
									</p>
								)}
							</div>

							<div>
								<label
									htmlFor="banner"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Banner{" "}
									<span className="text-muted-foreground">(opcional)</span>
								</label>
								<div className="relative">
									<Image
										className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										id="banner"
										{...register("banner", {
											validate: (value: string) => {
												if (!value) return true;
												try {
													new URL(value);
													return true;
												} catch {
													return "URL inválida";
												}
											},
										})}
										placeholder="https://exemplo.com/banner.jpg"
										className="pl-10"
										disabled={updateMutation.isPending}
										onChange={(e) => handleBannerChange(e.target.value)}
										aria-invalid={!!errors.banner}
										aria-describedby={
											errors.banner ? "banner-error" : "banner-hint"
										}
									/>
								</div>
								{errors.banner && (
									<p
										id="banner-error"
										className="mt-1 text-sm text-destructive"
										role="alert"
									>
										{errors.banner.message}
									</p>
								)}
								<p
									id="banner-hint"
									className="mt-1 text-xs text-muted-foreground"
								>
									URL direta da imagem (jpg, png, webp). Recomendado:
									1200×400px.
								</p>

								{bannerPreview && (
									<div className="mt-3 relative aspect-video rounded-lg overflow-hidden border border-border/50">
										<img
											src={bannerPreview}
											alt="Prévia do banner"
											className="w-full h-full object-cover"
											onError={(e) => {
												e.currentTarget.style.display = "none";
												setBannerPreview(null);
											}}
										/>
										<button
											type="button"
											onClick={() => {
												setValue("banner", "");
												setBannerPreview(null);
											}}
											className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
											aria-label="Remover banner"
										>
											<X className="h-4 w-4" aria-hidden="true" />
										</button>
									</div>
								)}
							</div>

							<Button
								type="submit"
								disabled={updateMutation.isPending}
								className="w-full sm:w-auto"
							>
								{updateMutation.isPending ? (
									<>
										<Loader2
											className="mr-2 h-4 w-4 animate-spin"
											aria-hidden="true"
										/>
										Salvando...
									</>
								) : (
									<>
										<Save className="mr-2 h-4 w-4" aria-hidden="true" />
										Salvar Alterações
									</>
								)}
							</Button>
						</form>
					</CardContent>
				</Card>

				{/* Shop Stats */}
				<Card>
					<CardHeader>
						<CardTitle className="font-display italic text-xl">
							Sua Loja
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-4 md:grid-cols-3">
							<div className="p-4 rounded-lg bg-muted/50">
								<p className="text-sm text-muted-foreground">ID da Loja</p>
								<p className="font-mono text-sm text-foreground break-all">
									{shop?.id}
								</p>
							</div>
							<div className="p-4 rounded-lg bg-muted/50">
								<p className="text-sm text-muted-foreground">Proprietário</p>
								<p className="font-medium text-foreground">{user?.name}</p>
							</div>
							<div className="p-4 rounded-lg bg-muted/50">
								<p className="text-sm text-muted-foreground">Criada em</p>
								<p className="font-medium text-foreground">
									{shop?.createdAt.toLocaleDateString("pt-BR")}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Danger Zone */}
				<Card className="border-destructive/20 bg-destructive/5">
					<CardHeader>
						<div className="flex items-center gap-2">
							<AlertTriangle
								className="h-5 w-5 text-destructive"
								aria-hidden="true"
							/>
							<CardTitle className="font-display italic text-xl text-destructive">
								Zona de Perigo
							</CardTitle>
						</div>
						<CardDescription className="text-muted-foreground">
							Ações irreversíveis. Tenha certeza antes de prosseguir.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between p-4 rounded-lg bg-background border border-border/50">
							<div>
								<p className="font-medium text-foreground">Excluir Loja</p>
								<p className="text-sm text-muted-foreground">
									Remove permanentemente sua loja, todos os colecionáveis, tags
									e dados associados. Esta ação não pode ser desfeita.
								</p>
							</div>
							<Button
								variant="destructive"
								onClick={() => setShowDeleteConfirm(true)}
								disabled={deleteMutation.isPending}
							>
								<Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
								Excluir Loja
							</Button>
						</div>
					</CardContent>
				</Card>

				{/* Delete Confirmation Modal */}
				{showDeleteConfirm && (
					<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
						<Card className="w-full max-w-md">
							<CardHeader>
								<CardTitle className="font-display italic text-xl text-destructive">
									Confirmar Exclusão
								</CardTitle>
								<CardDescription>
									Tem certeza? Esta ação removerá permanentemente:
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<ul className="space-y-2 text-sm text-muted-foreground">
									<li className="flex items-center gap-2">
										• <span>Sua loja</span>
									</li>
									<li className="flex items-center gap-2">
										• <span>Todos os colecionáveis</span>
									</li>
									<li className="flex items-center gap-2">
										• <span>Todas as tags</span>
									</li>
									<li className="flex items-center gap-2">
										• <span>Todas as variantes</span>
									</li>
								</ul>
								<div className="flex gap-2">
									<Button
										variant="outline"
										className="flex-1"
										onClick={() => setShowDeleteConfirm(false)}
									>
										Cancelar
									</Button>
									<Button
										variant="destructive"
										className="flex-1"
										onClick={handleDelete}
										disabled={deleteMutation.isPending}
									>
										{deleteMutation.isPending
											? "Excluindo..."
											: "Confirmar Exclusão"}
									</Button>
								</div>
							</CardContent>
						</Card>
					</div>
				)}
			</div>
		</DashboardLayout>
	);
}
