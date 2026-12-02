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
	useCreateProduct,
	useDeleteProduct,
	useProducts,
	useUpdateProduct,
} from "@/hooks/use-products";
import { toast } from "@/hooks/use-toast";
import type { Product } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
	ArrowLeft,
	Boxes,
	Loader2,
	Package,
	Pencil,
	Plus,
	Trash2,
	X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

interface ProductFormData {
	name: string;
	price: string;
	quantity: string;
	image_url: string;
	description: string;
}

const EMPTY_FORM: ProductFormData = {
	name: "",
	price: "",
	quantity: "0",
	image_url: "",
	description: "",
};

export function AdminProductsPage() {
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
	const [formError, setFormError] = useState<string | null>(null);

	const { data: products, isLoading } = useProducts();
	const createMutation = useCreateProduct();
	const updateMutation = useUpdateProduct();
	const deleteMutation = useDeleteProduct();

	const isSaving = createMutation.isPending || updateMutation.isPending;

	const updateField = (field: keyof ProductFormData, value: string) => {
		setForm((previous) => ({ ...previous, [field]: value }));
	};

	const resetForm = () => {
		setEditingId(null);
		setForm(EMPTY_FORM);
		setFormError(null);
	};

	const startEdit = (product: Product) => {
		setEditingId(product.id);
		setForm({
			name: product.name,
			price: String(product.price),
			quantity: String(product.stock),
			image_url: product.image,
			description: product.description,
		});
		setFormError(null);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		setFormError(null);

		const name = form.name.trim();
		if (!name) {
			setFormError("Nome é obrigatório.");
			return;
		}

		const price = Number(form.price);
		if (!Number.isFinite(price) || price < 0) {
			setFormError("Preço deve ser um número maior ou igual a zero.");
			return;
		}

		const quantity = Number.parseInt(form.quantity || "0", 10);
		if (!Number.isInteger(quantity) || quantity < 0) {
			setFormError("Quantidade deve ser um inteiro maior ou igual a zero.");
			return;
		}

		const imageUrl = form.image_url.trim();
		if (!imageUrl) {
			setFormError("URL da imagem é obrigatória.");
			return;
		}
		try {
			new URL(imageUrl);
		} catch {
			setFormError("URL da imagem inválida.");
			return;
		}

		const payload = {
			name,
			price,
			quantity,
			image_url: imageUrl,
			description: form.description.trim(),
		};

		try {
			if (editingId) {
				await updateMutation.mutateAsync({ id: editingId, data: payload });
				toast({ title: "Produto atualizado", description: name });
			} else {
				await createMutation.mutateAsync(payload);
				toast({ title: "Produto criado! ✨", description: name });
			}
			resetForm();
		} catch (error: any) {
			const message =
				error.response?.data?.errors?.[0]?.message ||
				error.response?.data?.error ||
				"Erro ao salvar produto";
			setFormError(message);
			toast({ title: "Erro", description: message, variant: "destructive" });
		}
	};

	const handleDelete = async (product: Product) => {
		if (!confirm(`Excluir o produto "${product.name}"?`)) return;

		try {
			await deleteMutation.mutateAsync(product.id);
			if (editingId === product.id) resetForm();
			toast({ title: "Produto excluído", description: product.name });
		} catch (error: any) {
			toast({
				title: "Erro",
				description: error.response?.data?.error || "Erro ao excluir produto",
				variant: "destructive",
			});
		}
	};

	return (
		<DashboardLayout>
			<div className="space-y-6">
				<div>
					<Button variant="ghost" size="sm" asChild className="-ml-2 mb-2">
						<Link to="/admin">
							<ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
							Painel administrativo
						</Link>
					</Button>
					<h1 className="font-display italic text-3xl font-semibold text-foreground">
						Produtos (legado)
					</h1>
					<p className="text-muted-foreground mt-1">
						Entidade legada de produtos. Os colecionáveis usam variantes e são
						gerenciados na área da loja.
					</p>
				</div>

				<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<h2 className="font-display italic text-xl font-semibold text-foreground">
								Produtos cadastrados
							</h2>
							<Badge variant="secondary">{products?.length ?? 0}</Badge>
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
						) : products && products.length > 0 ? (
							<ul className="space-y-3" aria-label="Lista de produtos">
								{products.map((product) => (
									<li key={product.id}>
										<Card
											className={
												editingId === product.id
													? "border-primary/60"
													: undefined
											}
										>
											<CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
												<div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-[var(--radius)] bg-muted">
													{product.image ? (
														<img
															src={product.image}
															alt=""
															className="h-full w-full object-cover"
														/>
													) : (
														<div className="grid h-full w-full place-items-center text-muted-foreground/40">
															<Package className="h-5 w-5" aria-hidden="true" />
														</div>
													)}
												</div>

												<div className="min-w-0 flex-1">
													<h3 className="font-medium text-foreground">
														{product.name}
													</h3>
													<p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
														{product.description || "Sem descrição"}
													</p>
												</div>

												<div className="sm:text-right">
													<p className="font-semibold text-primary">
														{formatCurrency(product.price)}
													</p>
													<p className="text-xs text-muted-foreground">
														{product.stock} em estoque
													</p>
												</div>

												<div className="flex gap-2 sm:flex-col">
													<Button
														variant="outline"
														size="sm"
														onClick={() => startEdit(product)}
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
														onClick={() => handleDelete(product)}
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
										Nenhum produto cadastrado
									</h3>
									<p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
										Crie um produto legado pelo formulário ao lado.
									</p>
								</CardContent>
							</Card>
						)}
					</div>

					<Card className="lg:sticky lg:top-24">
						<CardHeader>
							<div className="flex items-start justify-between gap-2">
								<div>
									<CardTitle className="font-display italic text-xl">
										{editingId ? "Editar produto" : "Novo produto"}
									</CardTitle>
									<CardDescription className="mt-1">
										{editingId
											? "Atualize os dados do produto selecionado."
											: "Preencha os dados para criar um produto."}
									</CardDescription>
								</div>
								{editingId && (
									<Button
										variant="ghost"
										size="icon-sm"
										onClick={resetForm}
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
										htmlFor="product-name"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Nome <span className="text-destructive">*</span>
									</label>
									<Input
										id="product-name"
										value={form.name}
										onChange={(event) =>
											updateField("name", event.target.value)
										}
										placeholder="Ex: Chaveiro de crochê"
										maxLength={120}
										disabled={isSaving}
									/>
								</div>

								<div className="grid grid-cols-2 gap-3">
									<div>
										<label
											htmlFor="product-price"
											className="mb-2 block text-sm font-medium text-foreground"
										>
											Preço (R$) <span className="text-destructive">*</span>
										</label>
										<Input
											id="product-price"
											type="number"
											min={0}
											step="0.01"
											value={form.price}
											onChange={(event) =>
												updateField("price", event.target.value)
											}
											disabled={isSaving}
										/>
									</div>
									<div>
										<label
											htmlFor="product-quantity"
											className="mb-2 block text-sm font-medium text-foreground"
										>
											Estoque <span className="text-destructive">*</span>
										</label>
										<Input
											id="product-quantity"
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
								</div>

								<div>
									<label
										htmlFor="product-image"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Imagem <span className="text-destructive">*</span>
									</label>
									<Input
										id="product-image"
										type="url"
										value={form.image_url}
										onChange={(event) =>
											updateField("image_url", event.target.value)
										}
										placeholder="https://exemplo.com/produto.jpg"
										disabled={isSaving}
									/>
								</div>

								<div>
									<label
										htmlFor="product-description"
										className="mb-2 block text-sm font-medium text-foreground"
									>
										Descrição
									</label>
									<Textarea
										id="product-description"
										value={form.description}
										onChange={(event) =>
											updateField("description", event.target.value)
										}
										placeholder="Detalhes do produto..."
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
											onClick={resetForm}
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
												Criar produto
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
