"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Lock, Mail, Sparkles, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { registerAndVerify } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import { toast } from "@/hooks/use-toast";

export function RegisterPage() {
	const navigate = useNavigate();
	const { refresh } = useAuth();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<{
		email: string;
		password: string;
		confirmPassword: string;
	}>({
		defaultValues: {
			email: "",
			password: "",
			confirmPassword: "",
		},
	});

	const onSubmit = async (data: {
		email: string;
		password: string;
		confirmPassword: string;
	}) => {
		if (data.password !== data.confirmPassword) {
			setError("As senhas não coincidem");
			return;
		}

		setError(null);
		setIsLoading(true);

		try {
			await registerAndVerify({
				email: data.email.trim().toLowerCase(),
				password: data.password,
			});
			await refresh();
			toast({
				title: "Conta criada! 🎉",
				description: "Bem-vinda ao Doceiro. Vamos criar sua loja?",
			});
			navigate("/shop/create");
		} catch (err: any) {
			const message =
				err.response?.data?.errors?.[0]?.message ||
				err.response?.data?.error ||
				err.response?.data?.message ||
				"Erro ao criar conta. Tente novamente.";
			setError(message);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-background py-12 lg:py-16 px-4">
			<div className="container mx-auto max-w-md">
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
						Criar conta ✨
					</h1>
					<p className="text-lg text-muted-foreground">
						Entre para a comunidade de colecionadoras mais doce do Brasil.
					</p>
				</div>

				{/* Form */}
				<Card>
					<CardHeader className="pb-4">
						<CardTitle className="font-display italic text-2xl">
							Seus dados
						</CardTitle>
						<CardDescription>
							Use seu email e uma senha segura. Você confirmará o email no
							próximo passo.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
							{error && (
								<div
									className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
									role="alert"
								>
									<AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
									<span>{error}</span>
								</div>
							)}

							{/* Email */}
							<div>
								<label
									htmlFor="email"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Email <span className="text-destructive">*</span>
								</label>
								<div className="relative">
									<Mail
										className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										id="email"
										type="email"
										autoComplete="email"
										{...register("email", {
											required: "Email é obrigatório",
											pattern: {
												value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
												message: "Email inválido",
											},
										})}
										placeholder="seu@email.com"
										className="pl-10"
										disabled={isLoading}
										aria-invalid={!!errors.email}
										aria-describedby={errors.email ? "email-error" : undefined}
									/>
								</div>
								{errors.email && (
									<p
										id="email-error"
										className="mt-1 text-sm text-destructive"
										role="alert"
									>
										{errors.email.message}
									</p>
								)}
							</div>

							{/* Password */}
							<div>
								<label
									htmlFor="password"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Senha <span className="text-destructive">*</span>
								</label>
								<div className="relative">
									<Lock
										className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										id="password"
										type="password"
										autoComplete="new-password"
										{...register("password", {
											required: "Senha é obrigatória",
											minLength: {
												value: 8,
												message: "Mínimo 8 caracteres",
											},
										})}
										placeholder="Mínimo 8 caracteres"
										className="pl-10"
										disabled={isLoading}
										aria-invalid={!!errors.password}
										aria-describedby={
											errors.password ? "password-error" : "password-hint"
										}
									/>
								</div>
								{errors.password && (
									<p
										id="password-error"
										className="mt-1 text-sm text-destructive"
										role="alert"
									>
										{errors.password.message}
									</p>
								)}
								<p
									id="password-hint"
									className="mt-1 text-xs text-muted-foreground"
								>
									Use letras, números e símbolos para uma senha forte.
								</p>
							</div>

							{/* Confirm Password */}
							<div>
								<label
									htmlFor="confirmPassword"
									className="block text-sm font-medium text-foreground mb-2"
								>
									Confirmar senha <span className="text-destructive">*</span>
								</label>
								<div className="relative">
									<Lock
										className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										id="confirmPassword"
										type="password"
										autoComplete="new-password"
										{...register("confirmPassword", {
											required: "Confirme sua senha",
										})}
										placeholder="Repita a senha"
										className="pl-10"
										disabled={isLoading}
										aria-invalid={!!errors.confirmPassword}
										aria-describedby={
											errors.confirmPassword
												? "confirm-error"
												: undefined
										}
									/>
								</div>
								{errors.confirmPassword && (
									<p
										id="confirm-error"
										className="mt-1 text-sm text-destructive"
										role="alert"
									>
										{errors.confirmPassword.message}
									</p>
								)}
							</div>

							{/* Submit */}
							<Button
								type="submit"
								className="w-full"
								size="lg"
								disabled={isLoading}
							>
								{isLoading ? (
									<>
										<Loader2
											className="mr-2 h-4 w-4 animate-spin"
											aria-hidden="true"
										/>
										Criando conta...
									</>
								) : (
									"Criar conta ✨"
								)}
							</Button>

							<p className="text-center text-xs text-muted-foreground">
								Ao criar, você concorda com nossos{" "}
								<Link to="/termos" className="underline hover:text-primary">
									Termos de Uso
								</Link>{" "}
								e{" "}
								<Link
									to="/privacidade"
									className="underline hover:text-primary"
								>
									Política de Privacidade
								</Link>
								.
							</p>
						</form>
					</CardContent>
				</Card>

				{/* Login link */}
				<div className="mt-6 text-center text-sm text-muted-foreground">
					Já tem conta?{" "}
					<Link to="/login" className="font-medium text-primary hover:underline">
						Entrar
					</Link>
				</div>

				{/* Benefits */}
				<div className="mt-10 grid grid-cols-3 gap-3 text-center">
					{[
						{
							icon: Sparkles,
							title: "Grátis",
							desc: "Sem taxa de adesão",
						},
						{
							icon: Lock,
							title: "Seguro",
							desc: "Dados protegidos",
						},
						{
							icon: Sparkles,
							title: "Comunidade",
							desc: "Colecionadoras reais",
						},
					].map((item, i) => (
						<div
							key={i}
							className="p-4 rounded-xl bg-card border border-border/50"
						>
							<div className="p-2 rounded-lg bg-primary/10 text-primary mx-auto mb-2 w-fit">
								<item.icon className="h-5 w-5" aria-hidden="true" />
							</div>
							<h3 className="font-medium text-sm text-foreground mb-1">
								{item.title}
							</h3>
							<p className="text-xs text-muted-foreground">{item.desc}</p>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}