"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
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
	useCollections,
	useCreateCollection,
	useDeleteCollection,
	useUpdateCollection,
} from "@/hooks/use-collections";
import { toast } from "@/hooks/use-toast";
import type { Collection } from "@/lib/api";
import {
	CalendarDays,
	Layers,
	Loader2,
	Pencil,
	Plus,
	Trash2,
	X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface CollectionFormData {
	name: string;
	franchise: string;
	release_date: string;
	image_url: string;
	description: string;
}

const EMPTY_FORM: CollectionFormData = {
	name: "",
	franchise: "",
	release_date: "",
	image_url: "",
	description: "",
};

function formatReleaseDate(value: string | null): string | null {
	if (!value) return null;
	const date = new Date(`${value}T00:00:00`);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleDateString("pt-BR");
}

export function CollectionsDashboardPage() {
	const [editingId, setEditingId] = useState<string | null>(null);

	const { data: collections, isLoading } = useCollections();
	const createMutation = useCreateCollection();
	const updateMutation = useUpdateCollection();
	const deleteMutation = useDeleteCollection();

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<CollectionFormData>({ defaultValues: EMPTY_FORM });

	useEffect(() => {
		if (!editingId) return;
		const collection = collections?.find((item) => item.id === editingId);
		if (!collection) return;
		reset({
			name: collection.name,
			franchise: collection.franchise ?? "",
			release_date: collection.releaseDate ?? "",
			image_url: collection.imageUrl ?? "",
			description: collection.description ?? "",
		});
	}, [collections, editingId, reset]);

	const startEdit = (collection: Collection) => {
		setEditingId(collection.id);
		reset({
			name: collection.name,
			franchise: collection.franchise ?? "",
			release_date: collection.releaseDate ?? "",
			image_url: collection.imageUrl ?? "",
			description: collection.description ?? "",
		});
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const cancelEdit = () => {
		setEditingId(null);
		reset(EMPTY_FORM);
	};

	const onSubmit = async (data: CollectionFormData) => {
		const trimmed = {
			name: data.name.trim(),
			franchise: data.franchise.trim(),
			release_date: data.release_date,
			image_url: data.image_url.trim(),
			description: data.description.trim(),
		};
		const payload = editingId
			? trimmed
			: {
					name: trimmed.name,
					franchise: trimmed.franchise || undefined,
					release_date: trimmed.release_date || undefined,
					image_url: trimmed.image_url || undefined,
					description: trimmed.description || undefined,
				};

		try {
			if (editingId) {
				await updateMutation.mutateAsync({ id: editingId, data: payload });
				toast({
					title: "Coleção atualizada",
					description: `"${payload.name}" foi salva.`,
				});
			} else {
				await createMutation.mutateAsync(payload);
				toast({
					title: "Coleção criada! ✨",
					description: `"${payload.name}" já pode ser associada aos colecionáveis.`,
				});
			}
			cancelEdit();
		} catch (error: any) {
			const message =
				error.response?.data?.errors?.[0]?.message ||
				error.response?.data?.error ||
				"Erro ao salvar coleção";
			toast({ title: "Erro", description: message, variant: "destructive" });
		}
	};

	const handleDelete = async (collection: Collection) => {
		if (
			!confirm(
				`Excluir a coleção "${collection.name}"? Os colecionáveis permanecem, mas ficam sem coleção.`,
			)
		) {
			return;
		}

		try {
			await deleteMutation.mutateAsync(collection.id);
			if (editingId === collection.id) cancelEdit();
			toast({ title: "Coleção excluída", description: collection.name });
		} catch (error: any) {
			toast({
				title: "Erro",
				description: error.response?.data?.error || "Erro ao excluir coleção",
				variant: "destructive",
			});
		}
	};

	const isSaving = createMutation.isPending || updateMutation.isPending;

	return (
		<DashboardLayout>
			<div className="space-y-6">
				<div>
					<h1 className="font-display italic text-3xl font-semibold text-foreground">
						Coleções
					</h1>
					<p className="text-muted-foreground mt-1">
						Agrupe seus colecionáveis por franquia, set ou lançamento.
					</p>
				</div>

				<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
					{/* Collections list */}
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<h2 className="font-display italic text-xl font-semibold text-foreground">
								Suas coleções
							</h2>
							<Badge variant="secondary">
								{collections?.length ?? 0} no total
							</Badge>
						</div>

						{isLoading ? (
							<div className="space-y-3" aria-busy="true">
								{Array.from({ length: 3 }).map((_, index) => (
									<div
										key={index}
										className="h-24 rounded-[var(--radius)] bg-muted animate-pulse"
									/>
								))}
							</div>
						) : collections && collections.length > 0 ? (
							<ul className="space-y-3" aria-label="Lista de coleções">
								{collections.map((collection) => (
									<li key={collection.id}>
										<Card
											className={
												editingId === collection.id
													? "border-primary/60"
													: undefined
											}
										>
											<CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
												<div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-[var(--radius)] bg-muted">
													{collection.imageUrl ? (
														<img
															src={collection.imageUrl}
															alt=""
															className="h-full w-full object-cover"
														/>
													) : (
														<div className="grid h-full w-full place-items-center text-muted-foreground/40">
															<Layers className="h-6 w-6" aria-hidden="true" />
														</div>
													)}
												</div>

												<div className="min-w-0 flex-1">
													<div className="flex flex-wrap items-center gap-2">
														<h3 className="font-medium text-foreground">
															{collection.name}
														</h3>
														{collection.franchise && (
															<Badge variant="outline">
																{collection.franchise}
															</Badge>
														)}
													</div>
													{collection.description && (
														<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
															{collection.description}
														</p>
													)}
													{formatReleaseDate(collection.releaseDate) && (
														<p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
															<CalendarDays
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
															Lançamento:{" "}
															{formatReleaseDate(collection.releaseDate)}
														</p>
													)}
												</div>

												<div className="flex gap-2 sm:flex-col">
													<Button
														variant="outline"
														size="sm"
														onClick={() => startEdit(collection)}
													>
														<Pencil
															className="mr-1.5 h-3.5 w-3.5"
															aria-hidden="true"
														/>
														Editar
													</Button>
													<Button
														variant="ghost"
														size="sm"
														className="text-destructive hover:text-destructive"
														onClick={() => handleDelete(collection)}
														disabled={deleteMutation.isPending}
													>
														<Trash2
															className="mr-1.5 h-3.5 w-3.5"
															aria-hidden="true"
														/>
														Excluir
													</Button>
												</div>
											</CardContent>
										</Card>
									</li>
								))}
							</ul>
						) : (
							<Card>
								<CardContent className="py-12 text-center">
									<Layers
										className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30"
										aria-hidden="true"
									/>
									<h3 className="font-display italic text-lg font-semibold text-foreground">
										Nenhuma coleção ainda
									</h3>
									<p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
										Crie uma coleção para organizar seus itens por franquia ou
										lançamento.
									</p>
								</CardContent>
							</Card>
						)}
					</div>

					{/* Form */}
					<Card className="lg:sticky lg:top-24">
						<CardHeader>
							<div className="flex items-start justify-between gap-2">
								<div>
									<CardTitle className="font-display italic text-xl">
										{editingId ? "Editar coleção" : "Nova coleção"}
									</CardTitle>
									<CardDescription className="mt-1">
										{editingId
											? "Atualize os dados da coleção selecionada."
											: "Coleções podem ser associadas a qualquer colecionável."}
									</CardDescription>
								</div>
								{editingId && (
									<Button
										variant="ghost"
										size="icon-sm"
										onClick={cancelEdit}
										aria-label="Cancelar edição"
									>
										<X className="h-4 w-4" aria-hidden="true" />
									</Button>
								)}
							</div>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
								<div>
									<label
										htmlFor="collection-name"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Nome <span className="text-destructive">*</span>
									</label>
									<Input
										id="collection-name"
										{...register("name", {
											required: "Nome é obrigatório",
											minLength: { value: 1, message: "Mínimo 1 caractere" },
											maxLength: {
												value: 120,
												message: "Máximo 120 caracteres",
											},
										})}
										placeholder="Ex: Pokémon Base Set"
										disabled={isSaving}
										aria-invalid={!!errors.name}
									/>
									{errors.name && (
										<p className="mt-1 text-sm text-destructive" role="alert">
											{errors.name.message}
										</p>
									)}
								</div>

								<div>
									<label
										htmlFor="collection-franchise"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Franquia{" "}
										<span className="text-muted-foreground">(opcional)</span>
									</label>
									<Input
										id="collection-franchise"
										{...register("franchise", {
											maxLength: {
												value: 100,
												message: "Máximo 100 caracteres",
											},
										})}
										placeholder="Ex: Pokémon"
										disabled={isSaving}
										aria-invalid={!!errors.franchise}
									/>
								</div>

								<div>
									<label
										htmlFor="collection-release"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Lançamento{" "}
										<span className="text-muted-foreground">(opcional)</span>
									</label>
									<Input
										id="collection-release"
										type="date"
										{...register("release_date")}
										disabled={isSaving}
									/>
								</div>

								<div>
									<label
										htmlFor="collection-image"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Imagem{" "}
										<span className="text-muted-foreground">(opcional)</span>
									</label>
									<Input
										id="collection-image"
										type="url"
										{...register("image_url", {
											validate: (value) => {
												if (!value) return true;
												try {
													new URL(value);
													return true;
												} catch {
													return "URL inválida";
												}
											},
										})}
										placeholder="https://exemplo.com/colecao.jpg"
										disabled={isSaving}
										aria-invalid={!!errors.image_url}
									/>
									{errors.image_url && (
										<p className="mt-1 text-sm text-destructive" role="alert">
											{errors.image_url.message}
										</p>
									)}
								</div>

								<div>
									<label
										htmlFor="collection-description"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Descrição{" "}
										<span className="text-muted-foreground">(opcional)</span>
									</label>
									<Textarea
										id="collection-description"
										{...register("description")}
										placeholder="Conte o que torna esta coleção especial..."
										rows={3}
										disabled={isSaving}
									/>
								</div>

								<div className="flex gap-2 pt-2">
									{editingId && (
										<Button
											type="button"
											variant="outline"
											className="flex-1"
											onClick={cancelEdit}
											disabled={isSaving}
										>
											Cancelar
										</Button>
									)}
									<Button type="submit" className="flex-1" disabled={isSaving}>
										{isSaving ? (
											<>
												<Loader2
													className="mr-2 h-4 w-4 animate-spin"
													aria-hidden="true"
												/>
												Salvando...
											</>
										) : editingId ? (
											"Salvar alterações"
										) : (
											<>
												<Plus className="mr-2 h-4 w-4" aria-hidden="true" />
												Criar coleção
											</>
										)}
									</Button>
								</div>
							</form>
						</CardContent>
					</Card>
				</div>
			</div>
		</DashboardLayout>
	);
}
