"use client";

import { CheckoutSummary } from "@/components/marketplace/checkout/checkout-summary";
import { PixPayment } from "@/components/marketplace/checkout/pix-payment";
import { ShippingOptions } from "@/components/marketplace/checkout/shipping-options";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	useCancelCheckout,
	useCreateCheckout,
	useShippingQuote,
} from "@/hooks/use-checkout";
import { toast } from "@/hooks/use-toast";
import type {
	Checkout,
	CheckoutCreateRequest,
	ShippingQuote,
	ShippingQuoteAddress,
} from "@/lib/api";
import {
	formatCep,
	formatCpf,
	formatCurrency,
	formatPhone,
	onlyDigits,
} from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
	AlertCircle,
	Lock,
	MapPin,
	QrCode,
	ShoppingBag,
	Sparkles,
	Truck,
	User,
} from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";

interface CheckoutFormValues {
	cep: string;
	shipping_method: string;
	name: string;
	email: string;
	tax_id: string;
	cellphone: string;
	street: string;
	number: string;
	neighborhood: string;
	city: string;
	state: string;
	complement: string;
}

const PICKUP_METHOD = "retirada";

interface ApiErrorPayload {
	error?: string;
	errors?: Array<{ message?: string }>;
}

function extractErrorMessage(error: unknown, fallback: string): string {
	if (axios.isAxiosError<ApiErrorPayload>(error)) {
		const payload = error.response?.data;
		return payload?.error ?? payload?.errors?.[0]?.message ?? fallback;
	}
	return fallback;
}

function CheckoutSteps({ current }: { current: "delivery" | "payment" }) {
	const steps = [
		{ id: "delivery", label: "Entrega" },
		{ id: "payment", label: "Pagamento" },
	] as const;

	return (
		<ol
			className="flex items-center gap-2 text-sm"
			aria-label="Etapas do checkout"
		>
			{steps.map((step, index) => {
				const active = current === step.id;
				return (
					<li key={step.id} className="flex items-center gap-2">
						<span
							aria-current={active ? "step" : undefined}
							className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
								active
									? "bg-primary text-primary-foreground"
									: "bg-muted text-muted-foreground"
							}`}
						>
							{index + 1}
						</span>
						<span
							className={
								active ? "font-medium text-foreground" : "text-muted-foreground"
							}
						>
							{step.label}
						</span>
						{index < steps.length - 1 && (
							<span className="h-px w-6 bg-border" aria-hidden="true" />
						)}
					</li>
				);
			})}
		</ol>
	);
}

function CheckoutSkeleton() {
	return (
		<div className="space-y-6" aria-busy="true" aria-live="polite">
			<span className="sr-only">Carregando sua caixinha…</span>
			<div className="card-base space-y-4 p-5 sm:p-6">
				<div className="skeleton h-6 w-40" />
				<div className="skeleton h-10 w-full" />
				<div className="skeleton h-10 w-full" />
				<div className="skeleton h-10 w-2/3" />
			</div>
			<div className="card-base space-y-4 p-5 sm:p-6">
				<div className="skeleton h-6 w-36" />
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="skeleton h-10 w-full" />
					<div className="skeleton h-10 w-full" />
				</div>
			</div>
		</div>
	);
}

export function CheckoutPage() {
	const { items, isAuthenticated, isLoading: cartLoading } = useCart();
	const queryClient = useQueryClient();

	const [quote, setQuote] = useState<ShippingQuote | null>(null);
	const [order, setOrder] = useState<Checkout | null>(null);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [cepFilled, setCepFilled] = useState(false);

	const paymentRef = useRef<HTMLDivElement | null>(null);

	const quoteMutation = useShippingQuote();
	const checkoutMutation = useCreateCheckout();
	const cancelMutation = useCancelCheckout();

	const {
		control,
		register,
		handleSubmit,
		setValue,
		watch,
		formState: { errors },
	} = useForm<CheckoutFormValues>({
		defaultValues: {
			cep: "",
			shipping_method: "",
			name: "",
			email: "",
			tax_id: "",
			cellphone: "",
			street: "",
			number: "",
			neighborhood: "",
			city: "",
			state: "",
			complement: "",
		},
		mode: "onTouched",
	});

	const shippingMethod = watch("shipping_method");
	const subtotal = items.reduce(
		(sum, item) => sum + item.price * item.quantity,
		0,
	);

	const selectedOption =
		quote?.options.find((option) => option.id === shippingMethod) ?? null;
	const shippingPrice = selectedOption?.price ?? null;
	const total = subtotal + (shippingPrice ?? 0);
	const needsAddress =
		shippingMethod !== "" && shippingMethod !== PICKUP_METHOD;

	const buildPayload = (data: CheckoutFormValues): CheckoutCreateRequest => ({
		customer: {
			name: data.name.trim(),
			email: data.email.trim().toLowerCase(),
			tax_id: onlyDigits(data.tax_id),
			cellphone: onlyDigits(data.cellphone),
		},
		address:
			data.shipping_method === PICKUP_METHOD
				? null
				: {
						zip_code: onlyDigits(data.cep),
						street: data.street.trim(),
						number: data.number.trim(),
						neighborhood: data.neighborhood.trim(),
						city: data.city.trim(),
						state: data.state.trim().toUpperCase(),
						complement: data.complement.trim() || undefined,
					},
		shipping_method: data.shipping_method,
	});

	const handleQuote = async () => {
		setSubmitError(null);
		const cepValid = await triggerCep();
		if (!cepValid) return;

		quoteMutation.mutate(
			{
				cep: onlyDigits(watch("cep")),
				items: items.map((item) => ({
					collectable_id: item.collectableId,
					variant_id: item.variantId,
					quantity: item.quantity,
				})),
			},
			{
				onSuccess: (result) => {
					setQuote(result);
					const preferred =
						result.options.find((option) => option.id === "pac") ??
						result.options[0];
					setValue("shipping_method", preferred.id);
					fillAddressFromCep(result.address);
					toast({
						title: "Frete calculado ✿",
						description: `${preferred.name} — ${
							preferred.free ? "grátis" : preferred.prazo_label
						}.`,
					});
				},
				onError: (error: unknown) => {
					setSubmitError(
						extractErrorMessage(
							error,
							"Não conseguimos calcular o frete agora. Tenta de novo?",
						),
					);
				},
			},
		);
	};

	/**
	 * Preenche o endereço devolvido pelo CEP sem sobrescrever o que a pessoa
	 * já digitou — sobram só os campos que ela precisa completar.
	 */
	const fillAddressFromCep = (address: ShippingQuoteAddress | null) => {
		if (!address) {
			return;
		}

		const current = watch();
		const filled: string[] = [];

		const pairs: Array<[keyof CheckoutFormValues, string]> = [
			["street", address.street],
			["neighborhood", address.neighborhood],
			["city", address.city],
			["state", address.state],
		];

		for (const [field, value] of pairs) {
			if (value.trim() === "") continue;
			if (String(current[field] ?? "").trim() !== "") continue;

			setValue(field, value, { shouldValidate: false });
			filled.push(field);
		}

		if (filled.length > 0) {
			setCepFilled(true);
		}
	};

	const triggerCep = async (): Promise<boolean> => {
		const cep = onlyDigits(watch("cep"));
		if (cep.length !== 8) {
			setSubmitError("Digite um CEP com 8 dígitos para calcular o frete.");
			return false;
		}
		return true;
	};

	const handleSubmitOrder = (data: CheckoutFormValues) => {
		setSubmitError(null);

		if (!quote || !data.shipping_method) {
			setSubmitError("Calcule o frete antes de continuar.");
			return;
		}

		checkoutMutation.mutate(buildPayload(data), {
			onSuccess: (checkout) => {
				setOrder(checkout);
				toast({
					title: "QR Code PIX gerado ✨",
					description:
						"Falta só confirmar o pagamento para embaralhar sua caixinha.",
				});
				paymentRef.current?.scrollIntoView({
					behavior: "smooth",
					block: "center",
				});
			},
			onError: (error: unknown) => {
				setSubmitError(
					extractErrorMessage(
						error,
						"Não conseguimos gerar o pagamento agora. Tenta de novo?",
					),
				);
			},
		});
	};

	const handleRegenerate = () => {
		const data = watch();
		const previousOrder = order;

		const create = () =>
			checkoutMutation.mutate(buildPayload(data), {
				onSuccess: (checkout) => setOrder(checkout),
				onError: (error: unknown) =>
					setSubmitError(
						extractErrorMessage(
							error,
							"Não conseguimos gerar um novo QR Code agora.",
						),
					),
			});

		if (!previousOrder || previousOrder.status === "paid") {
			create();
			return;
		}

		cancelMutation.mutate(previousOrder.id, {
			onSuccess: create,
			onError: () => create(),
		});
	};

	const handlePaid = () => {
		queryClient.invalidateQueries({ queryKey: ["cart"] });
		toast({
			title: "Pagamento confirmado! 💖",
			description: "Seu pedido foi pago. Já estamos arrumando a caixinha.",
		});
	};

	if (!isAuthenticated && !cartLoading) {
		return (
			<div className="min-h-screen bg-background px-4 py-16">
				<div className="container mx-auto max-w-md text-center">
					<span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
						<Lock className="h-7 w-7 text-primary" aria-hidden="true" />
					</span>
					<h1 className="mt-5 font-display text-3xl italic font-semibold text-foreground">
						Entre para finalizar ✿
					</h1>
					<p className="mt-3 text-muted-foreground">
						Sua caixinha mora na sua conta — assim ela fica guardada entre uma
						visita e outra.
					</p>
					<Button asChild size="lg" className="mt-6 w-full">
						<Link to="/login">Entrar na minha conta</Link>
					</Button>
					<Button asChild variant="ghost" className="mt-2 w-full">
						<Link to="/colecionaveis">Continuar escolhendo</Link>
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background px-4 py-10 lg:py-14">
			<div className="container mx-auto max-w-6xl">
				<div className="mb-8 flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className="font-display text-3xl italic font-semibold text-foreground lg:text-4xl">
							Finalizar compra ✿
						</h1>
						<p className="mt-2 text-muted-foreground">
							Escolha a entrega, confirme seus dados e pague com PIX. Só isso.
						</p>
					</div>
					<CheckoutSteps current={order ? "payment" : "delivery"} />
				</div>

				<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
					<div className="min-w-0 space-y-6">
						{cartLoading ? (
							<CheckoutSkeleton />
						) : items.length === 0 && !order ? (
							<div className="card-base p-10 text-center">
								<span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
									<ShoppingBag
										className="h-7 w-7 text-muted-foreground"
										aria-hidden="true"
									/>
								</span>
								<h2 className="mt-4 font-display text-xl italic font-semibold text-foreground">
									Sua caixinha está vazia
								</h2>
								<p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
									Volte para a coleção e escolha uma peça — prometemos embalar
									com muito carinho.
								</p>
								<Button asChild className="mt-6">
									<Link to="/colecionaveis">Explorar a coleção</Link>
								</Button>
							</div>
						) : (
							<>
								{order && (
									<div ref={paymentRef} className="scroll-mt-6">
										<PixPayment
											order={order}
											onRegenerate={handleRegenerate}
											onPaid={handlePaid}
										/>
									</div>
								)}

								{items.length > 0 && (
									<form
										onSubmit={handleSubmit(handleSubmitOrder)}
										className="space-y-6"
										noValidate
									>
								<section className="card-base p-5 sm:p-6">
									<div className="flex items-center gap-2">
										<Truck
											className="h-5 w-5 text-primary"
											aria-hidden="true"
										/>
										<h2 className="font-display text-xl italic font-semibold text-foreground">
											Entrega
										</h2>
									</div>
									<p className="mt-1 text-sm text-muted-foreground">
										Calculamos o frete da sua caixinha pra você.
									</p>

									<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
										<div className="flex-1">
											<Controller
												control={control}
												name="cep"
												rules={{ required: "CEP é obrigatório" }}
												render={({ field }) => (
													<Input
														{...field}
														label="CEP de destino"
														placeholder="01310-100"
														inputMode="numeric"
														autoComplete="postal-code"
														maxLength={9}
														error={errors.cep?.message}
														onChange={(event) => {
															field.onChange(formatCep(event.target.value));
															setQuote(null);
															setCepFilled(false);
															setValue("shipping_method", "");
														}}
													/>
												)}
											/>
										</div>
										<Button
											type="button"
											variant="outline"
											loading={quoteMutation.isPending}
											onClick={handleQuote}
											className="sm:mb-0"
										>
											<Truck className="h-4 w-4" aria-hidden="true" />
											Calcular frete
										</Button>
									</div>

									{quote && (
										<ShippingOptions
											options={quote.options}
											value={shippingMethod}
											onChange={(method) => {
												setValue("shipping_method", method, {
													shouldValidate: true,
												});
											}}
										/>
									)}

									{quote?.free_shipping_applied && (
										<p className="mt-3 text-xs text-secondary-foreground">
											Boa news: seu subtotal passou de{" "}
											{formatCurrency(quote.free_shipping_threshold)}, então a
											entrega fofa saiu de graça ✿
										</p>
									)}
								</section>

								<section className="card-base p-5 sm:p-6">
									<div className="flex items-center gap-2">
										<User className="h-5 w-5 text-primary" aria-hidden="true" />
										<h2 className="font-display text-xl italic font-semibold text-foreground">
											Quem recebe
										</h2>
									</div>

									<div className="mt-4 grid gap-4 sm:grid-cols-2">
										<div className="sm:col-span-2">
											<Input
												label="Nome completo"
												autoComplete="name"
												placeholder="Maria Silva"
												error={errors.name?.message}
												{...register("name", {
													required: "Nome é obrigatório",
													minLength: {
														value: 3,
														message: "Digite seu nome completo",
													},
												})}
											/>
										</div>
										<Input
											label="Email"
											type="email"
											autoComplete="email"
											placeholder="maria@email.com"
											error={errors.email?.message}
											{...register("email", {
												required: "Email é obrigatório",
												pattern: {
													value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
													message: "Email inválido",
												},
											})}
										/>
										<Controller
											control={control}
											name="tax_id"
											rules={{
												required: "CPF é obrigatório",
												validate: (value) =>
													onlyDigits(value).length === 11 ||
													"CPF deve ter 11 dígitos",
											}}
											render={({ field }) => (
												<Input
													{...field}
													label="CPF"
													inputMode="numeric"
													placeholder="529.982.247-25"
													maxLength={14}
													error={errors.tax_id?.message}
													onChange={(event) =>
														field.onChange(formatCpf(event.target.value))
													}
												/>
											)}
										/>
										<Controller
											control={control}
											name="cellphone"
											rules={{
												required: "Celular é obrigatório",
												validate: (value) =>
													onlyDigits(value).length >= 10 ||
													"Celular incompleto",
											}}
											render={({ field }) => (
												<Input
													{...field}
													label="Celular"
													type="tel"
													inputMode="tel"
													autoComplete="tel"
													placeholder="(11) 99999-9999"
													maxLength={15}
													error={errors.cellphone?.message}
													onChange={(event) =>
														field.onChange(formatPhone(event.target.value))
													}
												/>
											)}
										/>
									</div>
								</section>

								{needsAddress && (
									<section className="card-base p-5 sm:p-6">
										<div className="flex items-center gap-2">
											<MapPin
												className="h-5 w-5 text-primary"
												aria-hidden="true"
											/>
											<h2 className="font-display text-xl italic font-semibold text-foreground">
												Endereço
											</h2>
										</div>
										<p className="mt-1 text-sm text-muted-foreground">
											Entrega no CEP {onlyDigits(watch("cep")) || "—"}
										</p>
										{cepFilled ? (
											<p className="mt-1 flex items-center gap-1.5 text-xs text-secondary-foreground">
												<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
												Preenchemos o endereço pelo CEP — falta só confirmar o
												número e o complemento.
											</p>
										) : (
											quote !== null && (
												<p className="mt-1 text-xs text-muted-foreground">
													Não achamos esse CEP — preencha o endereço
													manualmente.
												</p>
											)
										)}

										<div className="mt-4 grid gap-4 sm:grid-cols-6">
											<div className="sm:col-span-4">
												<Input
													label="Rua"
													autoComplete="address-line1"
													placeholder="Av. Paulista"
													error={errors.street?.message}
													{...register("street", {
														required: "Rua é obrigatória",
													})}
												/>
											</div>
											<div className="sm:col-span-2">
												<Input
													label="Número"
													inputMode="numeric"
													placeholder="1000"
													error={errors.number?.message}
													{...register("number", {
														required: "Número é obrigatório",
													})}
												/>
											</div>
											<div className="sm:col-span-3">
												<Input
													label="Bairro"
													autoComplete="address-level3"
													placeholder="Bela Vista"
													error={errors.neighborhood?.message}
													{...register("neighborhood", {
														required: "Bairro é obrigatório",
													})}
												/>
											</div>
											<div className="sm:col-span-2">
												<Input
													label="Cidade"
													autoComplete="address-level2"
													placeholder="São Paulo"
													error={errors.city?.message}
													{...register("city", {
														required: "Cidade é obrigatória",
													})}
												/>
											</div>
											<div className="sm:col-span-1">
												<Input
													label="UF"
													autoComplete="address-level1"
													placeholder="SP"
													maxLength={2}
													error={errors.state?.message}
													{...register("state", {
														required: "UF é obrigatória",
														minLength: {
															value: 2,
															message: "Use 2 letras",
														},
														onChange: (event) => {
															event.target.value =
																event.target.value.toUpperCase();
														},
													})}
												/>
											</div>
											<div className="sm:col-span-6">
												<Input
													label="Complemento (opcional)"
													autoComplete="address-line2"
													placeholder="Apto 42, bloco B"
													{...register("complement")}
												/>
											</div>
										</div>
									</section>
								)}

								{!order && (
									<section className="card-base p-5 sm:p-6">
										<div className="flex items-center gap-2">
											<QrCode
												className="h-5 w-5 text-primary"
												aria-hidden="true"
											/>
											<h2 className="font-display text-xl italic font-semibold text-foreground">
												Pagamento
											</h2>
										</div>
										<p className="mt-1 text-sm text-muted-foreground">
											Geramos um QR Code PIX pelo AbacatePay. Você confere o
											total, paga e a caixinha é liberada na hora.
										</p>

										{submitError && (
											<div
												className="mt-4 flex items-start gap-2 rounded-[var(--radius)] border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive"
												role="alert"
											>
												<AlertCircle
													className="mt-0.5 h-4 w-4 flex-shrink-0"
													aria-hidden="true"
												/>
												<span>{submitError}</span>
											</div>
										)}

										<Button
											type="submit"
											size="lg"
											className="mt-5 w-full"
											loading={checkoutMutation.isPending}
											disabled={!quote}
										>
											<Sparkles className="h-4 w-4" aria-hidden="true" />
											Gerar QR Code PIX
										</Button>

										{!quote && (
											<p className="mt-2 text-center text-xs text-muted-foreground">
												Calcule o frete antes de gerar o pagamento.
											</p>
										)}
									</section>
								)}
								</form>
							)}
						</>
					)}
				</div>

				{items.length > 0 && (
						<CheckoutSummary
							items={items}
							subtotal={subtotal}
							shippingPrice={shippingPrice}
							shippingLabel={selectedOption?.prazo_label ?? null}
							total={total}
						/>
					)}
				</div>
			</div>
		</div>
	);
}
