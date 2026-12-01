import { useAuth } from "@/components/providers/auth-provider";
import {
	type AddListEntryRequest,
	addToWishlist,
	fetchWishlist,
	removeWishlistItem,
	updateWishlistItem,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useWishlist() {
	const { user } = useAuth();

	return useQuery({
		queryKey: ["wishlist"],
		queryFn: fetchWishlist,
		enabled: !!user,
		retry: false,
	});
}

export function useAddToWishlist() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: AddListEntryRequest) => addToWishlist(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["wishlist"] });
		},
	});
}

export function useUpdateWishlistItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			itemId,
			quantity,
		}: {
			itemId: string;
			quantity: number;
		}) => updateWishlistItem(itemId, quantity),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["wishlist"] });
		},
	});
}

export function useRemoveWishlistItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (itemId: string) => removeWishlistItem(itemId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["wishlist"] });
		},
	});
}
