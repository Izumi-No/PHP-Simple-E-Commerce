import {
	type Checkout,
	type CheckoutCreateRequest,
	type ShippingQuote,
	type ShippingQuoteItemRequest,
	cancelCheckout,
	createCheckout,
	fetchCheckout,
	fetchShippingQuote,
	simulateCheckoutPayment,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useShippingQuote() {
	return useMutation({
		mutationFn: (input: {
			cep: string;
			items: ShippingQuoteItemRequest[];
		}) => fetchShippingQuote(input),
	});
}

export function useCreateCheckout() {
	return useMutation({
		mutationFn: (data: CheckoutCreateRequest) => createCheckout(data),
	});
}

export function useCheckout(orderId: string | null, enabled = true) {
	return useQuery({
		queryKey: ["checkout", orderId],
		queryFn: () => fetchCheckout(orderId as string),
		enabled: enabled && !!orderId,
		refetchInterval: (query) =>
			query.state.data?.status === "paid" ? false : 3000,
		retry: false,
	});
}

export function useSimulateCheckoutPayment() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (orderId: string) => simulateCheckoutPayment(orderId),
		onSuccess: (checkout: Checkout) => {
			queryClient.setQueryData(["checkout", checkout.id], checkout);
			queryClient.invalidateQueries({ queryKey: ["cart"] });
		},
	});
}

export function useCancelCheckout() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (orderId: string) => cancelCheckout(orderId),
		onSuccess: (checkout: Checkout) => {
			queryClient.setQueryData(["checkout", checkout.id], checkout);
		},
	});
}

export type { Checkout, ShippingQuote };
