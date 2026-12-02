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
import { useCollectable } from "@/hooks/use-collectables";
import { toast } from "@/hooks/use-toast";
import {
	useCreateVariant,
	useDeleteVariant,
	useUpdateVariant,
	useVariants,
} from "@/hooks/use-variants";
import type { CollectableVariant } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
	ArrowLeft,
	Boxes,
	Loader2,
	Pencil,
	Plus,
	Trash2,
	X,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";

const CONDITIONS = [
	"Mint",
	"Near Mint",
	"Excellent",
	"Good",
	"Light Played",
	"Played",
	"Poor",
];

interface VariantFormData {
	name: string;
	condition: string;
	edition: string;
	grading: string;
	quantity: string;
	price_override: string;
	image_url: string;
}

const EMPTY_FORM: VariantFormData = {
	name: "",
	condition: "Mint",
	edition: "",
	grading: "",
	quantity: "0",
	price_override: "",
	image_url: "",
};

export function VariantsDashboardPage() {
	const { id = "" } = useParams<{ id: string }>();
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState<VariantFormData>(EMPTY_FORM);
	const [formError, setFormError] = useState<string | null>(null);

	const { data: collectable, isLoading: loadingCollectable } =
		useCollectable(id);
	const { data: variants, isLoading } = useVariants(id);
	const createMutation = useCreateVariant(id);
	const updateMutation = useUpdateVariant(id);
	const deleteMutation = useDeleteVariant(id);

	const isSaving = createMutation.isPending || updateMutation.isPending;

	const updateField = (field: keyof VariantFormData, value: string) => {
		setForm((previous) => ({ ...previous, [field]: value }));
	};

	const startEdit = (variant: CollectableVariant) => {
		setEditingId(variant.id);
		setForm({
			name: variant.name,
			condition: variant.condition,
			edition: variant.edition ?? "",
			grading: variant.grading ?? "",
			quantity: String(variant.quantity),
			price_override:
				variant.priceOverride !== null ? String(variant.priceOverride) : "",
			image_url: variant.imageUrl ?? "",
		});
		setFormError(null);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const cancelEdit = () => {
		setEditingId(null);
		setForm(EMPTY_FORM);
		setFormError(null);
	};

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		setFormError(null);

		const name = form.name.trim();
		if (!name) {
			setFormError("Nome da variante é obrigatório.");
			return;
		}
		if (!CONDITIONS.includes(form.condition)) {
			setFormError("Selecione uma condição válida.");
			return;
		}
		if (form.image_url.trim()) {
			try {
				new URL(form.image_url.trim());
			} catch {
				setFormError("URL da imagem inválida.");
				return;
			}
		}

		const payload = {
			name,
			condition: form.condition,
			edition: form.edition.trim() || undefined,
			grading: form.grading.trim() || undefined,
			quantity: Math.max(0, Number.parseInt(form.quantity || "0", 10) || 0),
			price_override: form.price_override.trim()
				? Number(form.price_override)
				: editingId
					? 0
					: undefined,
			image_url: form.image_url.trim() || undefined,
		};

		try {
			if (editingId) {
				await updateMutation.mutateAsync({ id: editingId, data: payload });
				toast({ title: "Variante atualizada", description: name });
			} else {
				await createMutation.mutateAsync(payload);
				toast({
					title: "Variante criada! ✨",
					description: `${name} agora aparece na vitrine.`,
				});
			}
			cancelEdit();
		} catch (error: any) {
			const message =
				error.response?.data?.errors?.[0]?.message ||
				error.response?.data?.error ||
				"Erro ao salvar variante";
			setFormError(message);
			toast({ title: "Erro", description: message, variant: "destructive" });
		}
	};

	const handleDelete = async (variant: CollectableVariant) => {
		if (!confirm(`Excluir a variante "${variant.name}"?`)) return;

		try {
			await deleteMutation.mutateAsync(variant.id);
			if (editingId === variant.id) cancelEdit();
			toast({ title: "Variante excluída", description: variant.name });
		} catch (error: any) {
			toast({
				title: "Erro",
				description: error.response?.data?.error || "Erro ao excluir variante",
				variant: "destructive",
			});
		}
	};

	return (
		<DashboardLayout>
			<div className="max-w-5xl space-y-6">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div>
						<Button variant="ghost" size="sm" asChild className="-ml-2 mb-2">
							<Link to="/dashboard/collectables">
								<ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
								Colecionáveis
							</Link>
						</Button>
						<h1 className="font-display italic text-3xl font-semibold text-foreground">
							Variantes
						</h1>
						<p className="text-muted-foreground mt-1">
							{loadingCollectable
								? "Carregando colecionável..."
								: collectable
									? `Condição, edição, grading e estoque de "${collectable.name}".`
									: "Colecionável não encontrado."}
						</p>
					</div>
					{collectable && (
						<Button variant="outline" asChild>
							<Link to={`/product/${collectable.id}`} target="_blank">
								Ver na loja
							</Link>
						</Button>
					)}
				</div>

				<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
					{/* Variants list */}
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<h2 className="font-display italic text-xl font-semibold text-foreground">
								Variantes cadastradas
							</h2>
							<Badge variant="secondary">{variants?.length ?? 0}</Badge>
						</div>

						{isLoading ? (
							<div className="space-y-3" aria-busy="true">
								{Array.from({ length: 3 }).map((_, index) => (
									<div
										key={index}
										className="h-20 rounded-[var(--radius)] bg-muted animate-pulse"
									/>
								))}
							</div>
						) : variants && variants.length > 0 ? (
							<ul className="space-y-3" aria-label="Lista de variantes">
								{variants.map((variant) => (
									<li key={variant.id}>
										<Card
											className={
												editingId === variant.id
													? "border-primary/60"
													: undefined
											}
										>
											<CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
												<div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-[var(--radius)] bg-muted">
													{variant.imageUrl ? (
														<img
															src={variant.imageUrl}
															alt=""
															className="h-full w-full object-cover"
														/>
													) : (
														<div className="grid h-full w-full place-items-center text-muted-foreground/40">
															<Boxes className="h-5 w-5" aria-hidden="true" />
														</div>
													)}
												</div>

												<div className="min-w-0 flex-1">
													<div className="flex flex-wrap items-center gap-2">
														<h3 className="font-medium text-foreground">
															{variant.name}
														</h3>
														<Badge variant="outline">{variant.condition}</Badge>
														{variant.grading && (
															<Badge variant="secondary">
																{variant.grading}
															</Badge>
														)}
													</div>
													<p className="mt-1 text-sm text-muted-foreground">
														{[variant.edition, `${variant.quantity} em estoque`]
															.filter(Boolean)
															.join(" • ")}
													</p>
												</div>

												<div className="sm:text-right">
													<p className="font-semibold text-primary">
														{formatCurrency(
															variant.priceOverride ?? collectable?.price ?? 0,
														)}
													</p>
													<p className="text-xs text-muted-foreground">
														{variant.quantity > 0 ? "Disponível" : "Esgotado"}
													</p>
												</div>

												<div className="flex gap-2 sm:flex-col">
													<Button
														variant="outline"
														size="sm"
														onClick={() => startEdit(variant)}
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
														onClick={() => handleDelete(variant)}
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
									<Boxes
										className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30"
										aria-hidden="true"
									/>
									<h3 className="font-display italic text-lg font-semibold text-foreground">
										Nenhuma variante ainda
									</h3>
									<p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
										Sem variantes o item aparece esgotado na loja. Crie ao menos
										uma para definir estoque, condição e preço.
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
										{editingId ? "Editar variante" : "Nova variante"}
									</CardTitle>
									<CardDescription className="mt-1">
										Preço vazio usa o preço base do colecionável.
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
							<form onSubmit={handleSubmit} className="space-y-4">
								{formError && (
									<div
										className="rounded-[var(--radius)] border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
										role="alert"
									>
										{formError}
									</div>
								)}

								<div>
									<label
										htmlFor="variant-name"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Nome <span className="text-destructive">*</span>
									</label>
									<Input
										id="variant-name"
										value={form.name}
										onChange={(event) =>
											updateField("name", event.target.value)
										}
										placeholder="Ex: PSA 10 Gem Mint"
										disabled={isSaving}
										maxLength={120}
									/>
								</div>

								<div>
									<label
										htmlFor="variant-condition"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Condição <span className="text-destructive">*</span>
									</label>
									<select
										id="variant-condition"
										value={form.condition}
										onChange={(event) =>
											updateField("condition", event.target.value)
										}
										className="input-field"
										disabled={isSaving}
									>
										{CONDITIONS.map((condition) => (
											<option key={condition} value={condition}>
												{condition}
											</option>
										))}
									</select>
								</div>

								<div className="grid grid-cols-2 gap-3">
									<div>
										<label
											htmlFor="variant-edition"
											className="mb-2 block text-sm font-medium text-foreground"
										>
											Edição
										</label>
										<Input
											id="variant-edition"
											value={form.edition}
											onChange={(event) =>
												updateField("edition", event.target.value)
											}
											placeholder="1st Edition"
											disabled={isSaving}
											maxLength={100}
										/>
									</div>
									<div>
										<label
											htmlFor="variant-grading"
											className="mb-2 block text-sm font-medium text-foreground"
										>
											Grading
										</label>
										<Input
											id="variant-grading"
											value={form.grading}
											onChange={(event) =>
												updateField("grading", event.target.value)
											}
											placeholder="PSA 10"
											disabled={isSaving}
											maxLength={100}
										/>
									</div>
								</div>

								<div className="grid grid-cols-2 gap-3">
									<div>
										<label
											htmlFor="variant-quantity"
											className="mb-2 block text-sm font-medium text-foreground"
										>
											Estoque <span className="text-destructive">*</span>
										</label>
										<Input
											id="variant-quantity"
											type="number"
											min={0}
											step={1}
											value={form.quantity}
											onChange={(event) =>
												updateField("quantity", event.target.value)
											}
											disabled={isSaving}
										/>
									</div>
									<div>
										<label
											htmlFor="variant-price"
											className="mb-2 block text-sm font-medium text-foreground"
										>
											Preço (R$)
										</label>
										<Input
											id="variant-price"
											type="number"
											min={0}
											step="0.01"
											value={form.price_override}
											onChange={(event) =>
												updateField("price_override", event.target.value)
											}
											placeholder="Preço base"
											disabled={isSaving}
										/>
									</div>
								</div>

								<div>
									<label
										htmlFor="variant-image"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Imagem{" "}
										<span className="text-muted-foreground">(opcional)</span>
									</label>
									<Input
										id="variant-image"
										type="url"
										value={form.image_url}
										onChange={(event) =>
											updateField("image_url", event.target.value)
										}
										placeholder="https://exemplo.com/variante.jpg"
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
												Criar variante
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
