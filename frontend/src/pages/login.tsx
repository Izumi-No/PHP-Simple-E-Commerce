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
import { login } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import { toast } from "@/hooks/use-toast";

export function LoginPage() {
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
	}>({
		defaultValues: {
			email: "",
			password: "",
		},
	});

	const onSubmit = async (data: { email: string; password: string }) => {
		setError(null);
		setIsLoading(true);

		try {
			await login({
				email: data.email.trim().toLowerCase(),
				password: data.password,
			});
			await refresh();
			toast({
				title: "Bem-vinda de volta! 💖",
				description: "Login realizado com sucesso.",
			});
			// Redirect to intended page or dashboard
			navigate("/shop/create");
		} catch (err: any) {
			const message =
				err.response?.data?.errors?.[0]?.message ||
				err.response?.data?.error ||
				err.response?.data?.message ||
				"Email ou senha inválidos. Tente novamente.";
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
						Entrar 💖
					</h1>
					<p className="text-lg text-muted-foreground">
						Acesse sua conta e continue criando sua coleção.
					</p>
				</div>

				{/* Form */}
				<Card>
					<CardHeader className="pb-4">
						<CardTitle className="font-display italic text-2xl">
							Seus dados
						</CardTitle>
						<CardDescription>
							Preencha seu email e senha para entrar.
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
										autoComplete="current-password"
										{...register("password", {
											required: "Senha é obrigatória",
										})}
										placeholder="Sua senha"
										className="pl-10"
										disabled={isLoading}
										aria-invalid={!!errors.password}
										aria-describedby={
											errors.password ? "password-error" : undefined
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
							</div>

							{/* Forgot password / Submit */}
							<div className="flex items-center justify-between">
								<Link
									to="/recuperar-senha"
									className="text-sm text-primary hover:underline"
								>
									Esqueceu a senha?
								</Link>
							</div>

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
										Entrando...
									</>
								) : (
									"Entrar 💖"
								)}
							</Button>
						</form>
					</CardContent>
				</Card>

				{/* Register link */}
				<div className="mt-6 text-center text-sm text-muted-foreground">
					Não tem conta?{" "}
					<Link to="/cadastro" className="font-medium text-primary hover:underline">
						Criar conta grátis
					</Link>
				</div>
			</div>
		</div>
	);
}