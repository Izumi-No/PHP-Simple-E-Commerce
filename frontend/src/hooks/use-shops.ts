import {
	type Shop,
	type ShopCreateRequest,
	type ShopUpdateRequest,
	type TagCreateRequest,
	createShop,
	createTag,
	deleteShop,
	deleteTag,
	fetchMyShop,
	fetchShopById,
	fetchShopTags,
	fetchShops,
	updateShop,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/* ---------- Shops ---------- */

export function useShops() {
	return useQuery({
		queryKey: ["shops"],
		queryFn: fetchShops,
	});
}

export function useShop(id: string) {
	return useQuery({
		queryKey: ["shop", id],
		queryFn: () => fetchShopById(id),
		enabled: !!id,
	});
}

export function useMyShop() {
	return useQuery({
		queryKey: ["shop", "me"],
		queryFn: fetchMyShop,
		retry: false,
	});
}

export function useCreateShop() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ShopCreateRequest) => createShop(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["shops"] });
			queryClient.invalidateQueries({ queryKey: ["shop", "me"] });
			queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
		},
	});
}

export function useUpdateShop() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ShopUpdateRequest }) =>
			updateShop(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: ["shops"] });
			queryClient.invalidateQueries({ queryKey: ["shop", id] });
			queryClient.invalidateQueries({ queryKey: ["shop", "me"] });
		},
	});
}

export function useDeleteShop() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteShop(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["shops"] });
			queryClient.invalidateQueries({ queryKey: ["shop", "me"] });
			queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
		},
	});
}

/* ---------- Tags ---------- */

export function useShopTags(shopId: string) {
	return useQuery({
		queryKey: ["shop", shopId, "tags"],
		queryFn: () => fetchShopTags(shopId),
		enabled: !!shopId,
	});
}

export function useCreateTag() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			shopId,
			data,
		}: { shopId: string; data: TagCreateRequest }) => createTag(shopId, data),
		onSuccess: (_, { shopId }) => {
			queryClient.invalidateQueries({ queryKey: ["shop", shopId, "tags"] });
		},
	});
}

export function useDeleteTag() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ shopId, tagId }: { shopId: string; tagId: string }) =>
			deleteTag(shopId, tagId),
		onSuccess: (_, { shopId }) => {
			queryClient.invalidateQueries({ queryKey: ["shop", shopId, "tags"] });
		},
	});
}

/* ---------- Helpers ---------- */

export function useShopOwner(
	shop: Shop | undefined,
	currentUserId: string | undefined,
): boolean {
	return shop?.owner === currentUserId;
}
