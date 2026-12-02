import {
	type CollectableVariantRequest,
	createVariant,
	deleteVariant,
	fetchVariantById,
	fetchVariants,
	updateVariant,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type VariantPayload = Omit<CollectableVariantRequest, "collectable_id">;

export function useVariants(collectableId: string) {
	return useQuery({
		queryKey: ["variants", collectableId],
		queryFn: () => fetchVariants(collectableId),
		enabled: !!collectableId,
	});
}

export function useVariant(id: string) {
	return useQuery({
		queryKey: ["variant", id],
		queryFn: () => fetchVariantById(id),
		enabled: !!id,
	});
}

export function useCreateVariant(collectableId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: VariantPayload) => createVariant(collectableId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["variants", collectableId] });
			queryClient.invalidateQueries({
				queryKey: ["collectable", collectableId],
			});
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}

export function useUpdateVariant(collectableId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: Partial<VariantPayload> }) =>
			updateVariant(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["variants", collectableId] });
			queryClient.invalidateQueries({
				queryKey: ["collectable", collectableId],
			});
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}

export function useDeleteVariant(collectableId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteVariant(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["variants", collectableId] });
			queryClient.invalidateQueries({
				queryKey: ["collectable", collectableId],
			});
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}
