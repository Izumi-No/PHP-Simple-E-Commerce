"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	useCollectable,
	useCreateCollectable,
	useUpdateCollectable,
} from "@/hooks/use-collectables";
import { useCollectableTags } from "@/hooks/use-collectable-tags";
import { useCollections } from "@/hooks/use-collections";
import { useShopTags } from "@/hooks/use-shops";
import { toast } from "@/hooks/use-toast";
import {
	attachTagToCollectable,
	detachTagFromCollectable,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp, Image, Loader2, Package, Plus, Tags, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";

interface CollectableFormData {
	name: string;
	description: string;
	images: string[];
	price: number;
	collection_id: string;
}

export function CollectableFormPage() {
	const { user } = useAuth();
	const shopId = user?.shopId;
	const params = useParams<{ id?: string }>();
	const navigate = useNavigate();
	const isEditing = !!params.id;

	const { data: collectable, isLoading: loadingCollectable } = useCollectable(
		params.id || "",
	);
	const { data: shopTags = [] } = useShopTags(shopId ?? "");
	const { data: attachedTags } = useCollectableTags(params.id || "");
	const { data: collections = [], isLoading: loadingCollections } =
		useCollections();
	const createMutation = useCreateCollectable();
	const updateMutation = useUpdateCollectable();
	const queryClient = useQueryClient();

	const [images, setImages] = useState<string[]>([]);
	const [newImageUrl, setNewImageUrl] = useState("");
	const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
	const [initialTagIds, setInitialTagIds] = useState<string[]>([]);
	const [tagsInitializedFor, setTagsInitializedFor] = useState<string | null>(
		null,
	);

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<CollectableFormData>({
		defaultValues: {
			name: "",
			description: "",
			images: [],
			price: 0,
			collection_id: "",
		},
	});

	// Load data when editing
	useEffect(() => {
		if (isEditing && collectable && !loadingCollectable) {
			reset({
				name: collectable.name,
				description: collectable.description,
				images: collectable.images,
				price: collectable.price,
				collection_id: collectable.collectionId || "",
			});
			setImages(collectable.images);
		}
	}, [collectable, loadingCollectable, isEditing, reset]);

	// Load attached tags once per collectable
	useEffect(() => {
		if (
			isEditing &&
			params.id &&
			attachedTags &&
			tagsInitializedFor !== params.id
		) {
			const ids = attachedTags.map((tag) => tag.id);
			setSelectedTagIds(ids);
			setInitialTagIds(ids);
			setTagsInitializedFor(params.id);
		}
	}, [attachedTags, isEditing, params.id, tagsInitializedFor]);

	const toggleTag = (tagId: string) => {
		setSelectedTagIds((previous) =>
			previous.includes(tagId)
				? previous.filter((id) => id !== tagId)
				: [...previous, tagId],
		);
	};

	const onSubmit = async (data: CollectableFormData) => {
		if (!shopId) {
			toast({
				title: "Erro",
				description: "Loja não encontrada",
				variant: "destructive",
			});
			return;
		}

		try {
			if (isEditing) {
				await updateMutation.mutateAsync({
					id: params.id!,
					data: {
						name: data.name,
						description: data.description,
						images,
						price: data.price,
						collection_id: data.collection_id || null,
					},
				});

				const toAttach = selectedTagIds.filter(
					(tagId) => !initialTagIds.includes(tagId),
				);
				const toDetach = initialTagIds.filter(
					(tagId) => !selectedTagIds.includes(tagId),
				);
				await Promise.all([
					...toAttach.map((tagId) =>
						attachTagToCollectable(params.id!, tagId),
					),
					...toDetach.map((tagId) =>
						detachTagFromCollectable(params.id!, tagId),
					),
				]);
				setInitialTagIds(selectedTagIds);
				queryClient.invalidateQueries({
					queryKey: ["collectable", params.id, "tags"],
				});

				toast({
					title: "Atualizado!",
					description: "Colecionável salvo com sucesso",
				});
			} else {
				const created = await createMutation.mutateAsync({
					shop_id: shopId,
					collection_id: data.collection_id || undefined,
					name: data.name,
					description: data.description,
					images,
					price: data.price,
				});

				if (created.id && selectedTagIds.length > 0) {
					await Promise.all(
						selectedTagIds.map((tagId) =>
							attachTagToCollectable(created.id, tagId),
						),
					);
				}

				queryClient.invalidateQueries({ queryKey: ["collectables"] });
				toast({
					title: "Criado! 🎉",
					description:
						"Agora adicione ao menos uma variante para liberar o estoque.",
				});
				navigate(`/dashboard/collectables/${created.id}/variants`);
			}
		} catch (error: any) {
			const message =
				error.response?.data?.errors?.[0]?.message ||
				error.response?.data?.error ||
				"Erro ao salvar";
			toast({ title: "Erro", description: message, variant: "destructive" });
		}
	};

	const addImage = () => {
		const url = newImageUrl.trim();
		if (!url) return;
		try {
			new URL(url);
		} catch {
			toast({
				title: "URL inválida",
				description: "Insira uma URL válida (http/https)",
				variant: "destructive",
			});
			return;
		}
		if (images.includes(url)) {
			toast({
				title: "Duplicada",
				description: "Esta imagem já foi adicionada",
				variant: "destructive",
			});
			return;
		}
		if (images.length >= 10) {
			toast({
				title: "Limite",
				description: "Máximo 10 imagens por colecionável",
				variant: "destructive",
			});
			return;
		}
		const next = [...images, url];
		setImages(next);
		setValue("images", next, { shouldDirty: true });
		setNewImageUrl("");
	};

	const removeImage = (index: number) => {
		setImages((prev) => {
			const next = prev.filter((_, i) => i !== index);
			setValue("images", next, { shouldDirty: true });
			return next;
		});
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
			<form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
				{/* Header */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div>
						<h1 className="font-display italic text-3xl font-semibold text-foreground">
							{isEditing ? "Editar Colecionável" : "Novo Colecionável"}
						</h1>
						<p className="text-muted-foreground mt-1">
							{isEditing
								? "Atualize as informações do seu produto."
								: "Preencha os dados para publicar seu colecionável."}
						</p>
					</div>
					<div className="flex gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => navigate("/dashboard/collectables")}
						>
							Cancelar
						</Button>
						<Button
							type="submit"
							disabled={
								isSubmitting ||
								createMutation.isPending ||
								updateMutation.isPending
							}
						>
							{isSubmitting ||
							createMutation.isPending ||
							updateMutation.isPending ? (
								<>
									<Loader2
										className="mr-2 h-4 w-4 animate-spin"
										aria-hidden="true"
									/>
									Salvando...
								</>
							) : isEditing ? (
								"Salvar Alterações"
							) : (
								<>
									<Plus className="mr-2 h-4 w-4" aria-hidden="true" />
									Publicar
								</>
							)}
						</Button>
					</div>
				</div>

				{/* Basic Info */}
				<Card>
					<CardHeader>
						<CardTitle className="font-display italic text-xl">
							Informações Básicas
						</CardTitle>
						<CardDescription>
							Dados principais que aparecem na vitrine e nas buscas.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<div>
							<label
								htmlFor="name"
								className="block text-sm font-medium text-foreground mb-2"
							>
								Nome <span className="text-destructive">*</span>
							</label>
							<Input
								id="name"
								{...register("name", {
									required: "Nome é obrigatório",
									minLength: { value: 2, message: "Mínimo 2 caracteres" },
									maxLength: { value: 255, message: "Máximo 255 caracteres" },
								})}
								placeholder="Ex: Kirby Plush Bastão Macio"
								disabled={isSubmitting}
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
								htmlFor="description"
								className="block text-sm font-medium text-foreground mb-2"
							>
								Descrição <span className="text-destructive">*</span>
							</label>
							<Textarea
								id="description"
								{...register("description", {
									required: "Descrição é obrigatória",
									minLength: { value: 10, message: "Mínimo 10 caracteres" },
									maxLength: { value: 5000, message: "Máximo 5000 caracteres" },
								})}
								placeholder="Descreva seu colecionável: materiais, tamanho, cuidados, o que torna especial..."
								rows={4}
								disabled={isSubmitting}
								aria-invalid={!!errors.description}
								aria-describedby={
									errors.description ? "desc-error" : "desc-hint"
								}
							/>
							{errors.description && (
								<p
									id="desc-error"
									className="mt-1 text-sm text-destructive"
									role="alert"
								>
									{errors.description.message}
								</p>
							)}
							<p id="desc-hint" className="mt-1 text-xs text-muted-foreground">
								Seja detalhado! Compradores gostam de saber materiais, dimensões
								e cuidados.
							</p>
						</div>

						<div>
							<label
								htmlFor="price"
								className="block text-sm font-medium text-foreground mb-2"
							>
								Preço (R$) <span className="text-destructive">*</span>
							</label>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
									R$
								</span>
								<Input
									id="price"
									type="number"
									step="0.01"
									min="0"
									{...register("price", {
										required: "Preço é obrigatório",
										min: {
											value: 0.01,
											message: "Preço deve ser maior que zero",
										},
										valueAsNumber: true,
									})}
									placeholder="0,00"
									className="pl-7"
									disabled={isSubmitting}
									aria-invalid={!!errors.price}
									aria-describedby={errors.price ? "price-error" : undefined}
								/>
							</div>
							{errors.price && (
								<p
									id="price-error"
									className="mt-1 text-sm text-destructive"
									role="alert"
								>
									{errors.price.message}
								</p>
							)}
						</div>

						<div>
							<label
								htmlFor="collection_id"
								className="block text-sm font-medium text-foreground mb-2"
							>
								Coleção{" "}
								<span className="text-muted-foreground">(opcional)</span>
							</label>
							<select
								id="collection_id"
								{...register("collection_id")}
								className="input-field"
								disabled={isSubmitting || loadingCollections}
							>
								<option value="">Sem coleção</option>
								{collections.map((collection) => (
									<option key={collection.id} value={collection.id}>
										{collection.name}
										{collection.franchise ? ` — ${collection.franchise}` : ""}
									</option>
								))}
							</select>
							<p className="mt-1 text-xs text-muted-foreground">
								{collections.length === 0
									? "Nenhuma coleção cadastrada. Crie uma em Coleções."
									: "Agrupe este item em um set ou franquia."}{" "}
								<Link
									to="/dashboard/collections"
									className="font-medium text-primary hover:underline"
								>
									Gerenciar coleções
								</Link>
							</p>
						</div>
					</CardContent>
				</Card>

				{/* Images */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<CardTitle className="font-display italic text-xl">
									Imagens
								</CardTitle>
								<CardDescription>
									Adicione até 10 fotos. A primeira será a capa na vitrine.
								</CardDescription>
							</div>
						</div>
					</CardHeader>
					<CardContent className="space-y-4">
						{/* Add image input */}
						<div className="flex gap-2">
							<div className="relative flex-1">
								<Image
									className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
									aria-hidden="true"
								/>
								<Input
									value={newImageUrl}
									onChange={(e) => setNewImageUrl(e.target.value)}
									onKeyDown={(e) =>
										e.key === "Enter" && (e.preventDefault(), addImage())
									}
									placeholder="https://exemplo.com/foto.jpg"
									className="pl-10"
									disabled={isSubmitting}
									aria-label="URL da imagem"
								/>
							</div>
							<Button
								type="button"
								onClick={addImage}
								disabled={isSubmitting || !newImageUrl.trim()}
							>
								<Plus className="mr-2 h-4 w-4" aria-hidden="true" />
								Adicionar
							</Button>
						</div>

						{/* Preview grid */}
						{images.length > 0 && (
							<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
								{images.map((url, index) => (
									<div
										key={index}
										className="relative aspect-square rounded-lg overflow-hidden border border-border/50 group"
									>
										<img
											src={url}
											alt={`Imagem ${index + 1}`}
											className="w-full h-full object-cover transition-transform group-hover:scale-105"
											onError={(e) => {
												e.currentTarget.style.display = "none";
												removeImage(index);
											}}
										/>
										{index === 0 && (
											<Badge className="absolute top-1 left-1 bg-primary/90 text-primary-foreground">
												Capa
											</Badge>
										)}
										<button
											type="button"
											onClick={() => removeImage(index)}
											className="absolute top-1 right-1 p-1.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
											aria-label={`Remover imagem ${index + 1}`}
											disabled={isSubmitting}
										>
											<X className="h-3 w-3" aria-hidden="true" />
										</button>
										{index > 0 && (
											<button
												type="button"
												onClick={() => {
													setImages((prev) => {
														const next = [...prev];
														const item = next.splice(index, 1)[0];
														next.unshift(item);
														setValue("images", next, { shouldDirty: true });
														return next;
													});
												}}
												className="absolute bottom-1 right-1 p-1.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
												aria-label="Definir como capa"
												disabled={isSubmitting}
											>
												<ArrowUp className="h-3 w-3" aria-hidden="true" />
											</button>
										)}
									</div>
								))}
							</div>
						)}

						{images.length === 0 && (
							<div className="aspect-video rounded-lg border-2 border-dashed border-border/50 flex items-center justify-center text-muted-foreground">
								<p className="text-sm">Nenhuma imagem adicionada</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Tags */}
				<Card>
					<CardHeader>
						<CardTitle className="font-display italic text-xl flex items-center gap-2">
							<Tags className="h-5 w-5 text-primary" aria-hidden="true" />
							Tags da loja
						</CardTitle>
						<CardDescription>
							Marque as tags que aparecem neste colecionável. As tags são criadas
							em{" "}
							<Link
								to="/dashboard/tags"
								className="font-medium text-primary hover:underline"
							>
								Tags
							</Link>
							.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{shopTags.length === 0 ? (
							<p className="text-sm text-muted-foreground">
								Você ainda não criou tags para a loja.
							</p>
						) : (
							<div className="flex flex-wrap gap-2" role="group" aria-label="Tags do colecionável">
								{shopTags.map((tag) => {
									const selected = selectedTagIds.includes(tag.id);
									return (
										<button
											key={tag.id}
											type="button"
											onClick={() => toggleTag(tag.id)}
											aria-pressed={selected}
											disabled={isSubmitting}
											className={cn(
												"rounded-full border px-3 py-1.5 text-sm transition-colors",
												selected
													? "border-primary bg-primary/10 text-primary"
													: "border-border/60 text-muted-foreground hover:border-primary/50 hover:text-foreground",
											)}
										>
											{tag.name}
										</button>
									);
								})}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Variants notice */}
				<Card className="bg-muted/30 border-border/50">
					<CardContent className="pt-6">
						<div className="flex items-start gap-3">
							<Package
								className="h-6 w-6 text-muted-foreground mt-0.5 flex-shrink-0"
								aria-hidden="true"
							/>
							<div>
								<h3 className="font-medium text-foreground mb-1">
									Variantes (condição, edição, grading)
								</h3>
								<p className="text-sm text-muted-foreground mb-3">
									As variantes são gerenciadas separadamente após criar o
									colecionável. Cada variante pode ter condição (Mint, Near
									Mint, etc.), edição, grading, preço próprio e estoque.
								</p>
								{isEditing && (
									<Button variant="outline" asChild size="sm">
										<Link to={`/dashboard/collectables/${params.id}/variants`}>
											Gerenciar Variantes →
										</Link>
									</Button>
								)}
							</div>
						</div>
					</CardContent>
				</Card>
			</form>
		</DashboardLayout>
	);
}
