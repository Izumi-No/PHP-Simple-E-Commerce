"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCheckout, useSimulateCheckoutPayment } from "@/hooks/use-checkout";
import type { Checkout } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
	CheckCircle2,
	Copy,
	Loader2,
	QrCode,
	RefreshCw,
	Timer,
	TriangleAlert,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface PixPaymentProps {
	order: Checkout;
	onRegenerate: () => void;
	onPaid?: () => void;
}

function parseExpiry(value: string | null): number | null {
	if (!value) return null;
	const timestamp = new Date(value.replace(" ", "T")).getTime();
	return Number.isNaN(timestamp) ? null : timestamp;
}

function formatCountdown(seconds: number): string {
	const minutes = Math.floor(seconds / 60);
	const rest = seconds % 60;
	return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function PixPayment({ order, onRegenerate, onPaid }: PixPaymentProps) {
	const { data: liveOrder } = useCheckout(order.id);
	const simulate = useSimulateCheckoutPayment();

	const [copied, setCopied] = useState(false);
	const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
	const notifiedPaid = useRef(false);

	const status = liveOrder?.status ?? order.status;
	const pix = liveOrder?.pix ?? order.pix;
	const total = liveOrder?.total ?? order.total;
	const expiresAt = parseExpiry(pix?.expires_at ?? null);

	useEffect(() => {
		if (expiresAt === null) return;
		const tick = () =>
			setSecondsLeft(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
		tick();
		const timer = setInterval(tick, 1000);
		return () => clearInterval(timer);
	}, [expiresAt]);

	useEffect(() => {
		if (status === "paid" && !notifiedPaid.current) {
			notifiedPaid.current = true;
			onPaid?.();
		}
	}, [status, onPaid]);

	const handleCopy = async () => {
		const code = pix?.br_code;
		if (!code) return;

		try {
			await navigator.clipboard.writeText(code);
		} catch {
			const textarea = document.createElement("textarea");
			textarea.value = code;
			textarea.setAttribute("readonly", "true");
			textarea.style.position = "fixed";
			textarea.style.opacity = "0";
			document.body.appendChild(textarea);
			textarea.select();
			document.execCommand("copy");
			document.body.removeChild(textarea);
		}

		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	if (status === "paid") {
		return (
			<div className="card-base p-6 text-center animate-fade-slide-up">
				<span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary/20 text-secondary-foreground">
					<CheckCircle2 className="h-7 w-7" aria-hidden="true" />
				</span>
				<h3 className="mt-4 font-display text-xl italic font-semibold text-foreground">
					Pagamento confirmado! ✨
				</h3>
				<p className="mt-2 text-sm text-muted-foreground">
					Seu pedido foi pago via PIX. Já estamos separando cada peça com
					cuidado e laço 💌
				</p>
				<dl className="mx-auto mt-5 max-w-xs space-y-1 text-sm">
					<div className="flex items-center justify-between">
						<dt className="text-muted-foreground">Pedido</dt>
						<dd className="font-mono text-xs text-foreground">
							{liveOrder?.id ?? order.id}
						</dd>
					</div>
					<div className="flex items-center justify-between">
						<dt className="text-muted-foreground">Total pago</dt>
						<dd className="font-semibold text-foreground">
							{formatCurrency(total)}
						</dd>
					</div>
				</dl>
			</div>
		);
	}

	if (status === "expired" || status === "cancelled") {
		return (
			<div className="card-base p-6 text-center animate-fade-slide-up">
				<span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/25 text-accent-foreground">
					<TriangleAlert className="h-7 w-7" aria-hidden="true" />
				</span>
				<h3 className="mt-4 font-display text-xl italic font-semibold text-foreground">
					Esse QR Code expirou
				</h3>
				<p className="mt-2 text-sm text-muted-foreground">
					Que tal gerar um novinho? Leva só um instante ✿
				</p>
				<Button className="mt-5" onClick={onRegenerate}>
					<RefreshCw className="h-4 w-4" aria-hidden="true" />
					Gerar novo QR Code
				</Button>
			</div>
		);
	}

	return (
		<div className="card-base p-5 sm:p-6 animate-fade-slide-up">
			<div className="flex flex-col gap-6 sm:flex-row">
				<div className="mx-auto w-full max-w-[220px] flex-shrink-0">
					{pix?.br_code_base64 ? (
						<img
							src={pix.br_code_base64}
							alt="QR Code PIX para pagamento"
							className="w-full rounded-[var(--radius)] border border-border bg-white p-3"
						/>
					) : (
						<div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius)] border border-border bg-muted">
							<QrCode
								className="h-10 w-10 text-muted-foreground"
								aria-hidden="true"
							/>
						</div>
					)}

					{secondsLeft !== null && (
						<p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
							<Timer className="h-3.5 w-3.5" aria-hidden="true" />
							expira em {formatCountdown(secondsLeft)}
						</p>
					)}
				</div>

				<div className="min-w-0 flex-1">
					<h3 className="font-display text-lg italic font-semibold text-foreground">
						Pague com PIX para concluir
					</h3>
					<p className="mt-1 text-sm text-muted-foreground">
						Escaneie o QR Code com o app do seu banco ou use o código "copia e
						cola" abaixo. A confirmação aparece aqui na hora.
					</p>

					<div className="mt-4">
						<label
							htmlFor="pix-copy-paste"
							className="block text-sm font-medium text-foreground"
						>
							PIX copia e cola
						</label>
						<div className="mt-1.5 flex gap-2">
							<Input
								id="pix-copy-paste"
								readOnly
								value={pix?.br_code ?? ""}
								className="font-mono text-xs"
								onFocus={(event) => event.currentTarget.select()}
							/>
							<Button
								type="button"
								variant="outline"
								size="icon"
								onClick={handleCopy}
								aria-label="Copiar código PIX"
								title="Copiar código PIX"
							>
								{copied ? (
									<CheckCircle2
										className="h-4 w-4 text-secondary"
										aria-hidden="true"
									/>
								) : (
									<Copy className="h-4 w-4" aria-hidden="true" />
								)}
							</Button>
						</div>
						{copied && (
							<output className="mt-1.5 block text-xs text-secondary-foreground">
								Código copiado! Cola no app do banco 💕
							</output>
						)}
					</div>

					<div className="mt-5 flex items-center justify-between rounded-[var(--radius)] bg-muted/60 px-4 py-3">
						<span className="text-sm text-muted-foreground">Total a pagar</span>
						<span className="font-display text-lg italic font-semibold text-primary">
							{formatCurrency(total)}
						</span>
					</div>

					<output
						className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
						aria-live="polite"
					>
						<Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
						Aguardando o pagamento...
					</output>

					{import.meta.env.DEV && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="mt-3 text-xs"
							loading={simulate.isPending}
							onClick={() => simulate.mutate(order.id)}
						>
							Simular pagamento (ambiente de teste)
						</Button>
					)}
				</div>
			</div>
		</div>
	);
}
