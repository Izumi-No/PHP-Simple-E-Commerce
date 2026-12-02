import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL",
	}).format(value);
}

export function generateId(): string {
	return Math.random().toString(36).substring(2, 15);
}

export function onlyDigits(value: string): string {
	return value.replace(/\D/g, "");
}

export function formatCep(value: string): string {
	const digits = onlyDigits(value).slice(0, 8);
	return digits.replace(/(\d{5})(\d)/, "$1-$2");
}

export function formatCpf(value: string): string {
	const digits = onlyDigits(value).slice(0, 11);
	return digits
		.replace(/(\d{3})(\d)/, "$1.$2")
		.replace(/(\d{3})(\d)/, "$1.$2")
		.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function formatPhone(value: string): string {
	const digits = onlyDigits(value).slice(0, 11);
	if (digits.length <= 10) {
		return digits.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
	}
	return digits.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}
