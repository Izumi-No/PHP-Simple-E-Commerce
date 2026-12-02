"use client";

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
import { useCreateShop } from "@/hooks/use-shops";
import { toast } from "@/hooks/use-toast";
import { Image, Loader2, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

export function ShopCreatePage() {
	const { user, refresh } = useAuth();
	const navigate = useNavigate();
	const createShopMutation = useCreateShop();
	const [bannerPreview, setBannerPreview] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		setValue,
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

	const onSubmit = async (data: { name: string; banner: string }) => {
		try {
			await createShopMutation.mutateAsync({
				name: data.name.trim(),
				banner: data.banner.trim() || undefined,
			});
			toast({
				title: "Loja criada! 🎉",
				description: "Sua loja está pronta. Comece a adicionar colecionáveis.",
			});
			await refresh();
			navigate("/dashboard");
		} catch (error: any) {
			const message =
				error.response?.data?.errors?.[0]?.message ||
				error.response?.data?.error ||
				"Erro ao criar loja";
			toast({
				title: "Erro",
				description: message,
				variant: "destructive",
			});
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

	if (user?.shopId) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background px-4">
				<Card className="w-full max-w-md">
					<CardContent className="pt-6">
						<div className="text-center">
							<Sparkles
								className="h-12 w-12 text-primary mx-auto mb-4"
								aria-hidden="true"
							/>
							<h1 className="font-display italic text-2xl font-semibold text-foreground mb-2">
								Você já tem uma loja!
							</h1>
							<p className="text-muted-foreground mb-6">
								Gerencie seus colecionáveis no painel da loja.
							</p>
							<Button asChild size="lg" className="w-full">
								<Link to="/dashboard">Ir para o Painel →</Link>
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background py-12 lg:py-16 px-4">
			<div className="container mx-auto max-w-2xl">
				{/* Header */}
				<div className="text-center mb-10">
					<Link
						to="/"
						className="inline-flex items-center gap-2 font-display italic font-semibold text-xl text-foreground hover:opacity-80 transition-opacity mb-6"
					>
						<Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
						<span>Doceiro</span>
					</Link>
					<h1 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-4">
						Crie sua Loja ✨
					</h1>
					<p className="text-lg text-muted-foreground">
						Comece a vender seus colecionáveis artesanais hoje mesmo.
						Configuração rápida, sem taxas escondidas.
					</p>
				</div>

				{/* Form */}
				<Card>
					<CardHeader className="pb-4">
						<CardTitle className="font-display italic text-2xl">
							Dados da Loja
						</CardTitle>
						<CardDescription>
							Preencha as informações básicas. Você pode editar depois no
							painel.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
							{/* Name */}
							<div>
								<label
									htmlFor="name"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Nome da Loja <span className="text-destructive">*</span>
								</label>
								<div className="relative">
									<Sparkles
										className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										id="name"
										{...register("name", {
											required: "Nome é obrigatório",
											minLength: { value: 2, message: "Mínimo 2 caracteres" },
											maxLength: {
												value: 255,
												message: "Máximo 255 caracteres",
											},
										})}
										placeholder="Ex: Cantinho da Lu"
										className="pl-10"
										disabled={createShopMutation.isPending}
										aria-invalid={!!errors.name}
										aria-describedby={errors.name ? "name-error" : undefined}
									/>
								</div>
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

							{/* Banner */}
							<div>
								<label
									htmlFor="banner"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Banner (URL da imagem){" "}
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
										disabled={createShopMutation.isPending}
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

								{/* Preview */}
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

							{/* Submit */}
							<Button
								type="submit"
								className="w-full"
								size="lg"
								disabled={createShopMutation.isPending}
							>
								{createShopMutation.isPending ? (
									<>
										<Loader2
											className="mr-2 h-4 w-4 animate-spin"
											aria-hidden="true"
										/>
										Criando...
									</>
								) : (
									"Criar Loja ✨"
								)}
							</Button>

							<p className="text-center text-xs text-muted-foreground">
								Ao criar, você concorda com nossos{" "}
								<Link to="/termos" className="underline hover:text-primary">
									Termos de Uso
								</Link>
								.
							</p>
						</form>
					</CardContent>
				</Card>

				{/* Benefits */}
				<div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
					{[
						{
							icon: Sparkles,
							title: "Sem comissão",
							desc: "Você recebe 100% das vendas",
						},
						{
							icon: Image,
							title: "Ilimitado",
							desc: "Adicione quantos colecionáveis quiser",
						},
						{
							icon: Loader2,
							title: "Gestão fácil",
							desc: "Painel intuitivo para pedidos",
						},
					].map((item, i) => (
						<div
							key={i}
							className="p-6 rounded-xl bg-card border border-border/50"
						>
							<div className="p-2 rounded-lg bg-primary/10 text-primary mx-auto mb-3 w-fit">
								<item.icon className="h-6 w-6" aria-hidden="true" />
							</div>
							<h3 className="font-medium text-foreground mb-1">{item.title}</h3>
							<p className="text-sm text-muted-foreground">{item.desc}</p>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
