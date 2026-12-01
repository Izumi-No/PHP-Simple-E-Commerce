import {
	type CollectableCreateRequest,
	type CollectableUpdateRequest,
	createCollectable,
	deleteCollectable,
	fetchCollectableById,
	fetchCollectables,
	updateCollectable,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/* ---------- Collectables ---------- */

export function useCollectables(
	params?: {
		shopId?: string;
		collectionId?: string;
		search?: string;
	},
	options?: { enabled?: boolean },
) {
	return useQuery({
		queryKey: ["collectables", params],
		queryFn: () => fetchCollectables(params),
		enabled: options?.enabled ?? true,
	});
}

export function useCollectable(id: string) {
	return useQuery({
		queryKey: ["collectable", id],
		queryFn: () => fetchCollectableById(id),
		enabled: !!id,
	});
}

export function useCreateCollectable() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CollectableCreateRequest) => createCollectable(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}

export function useUpdateCollectable() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: { id: string; data: CollectableUpdateRequest }) =>
			updateCollectable(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
			queryClient.invalidateQueries({ queryKey: ["collectable", id] });
		},
	});
}

export function useDeleteCollectable() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCollectable(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}
