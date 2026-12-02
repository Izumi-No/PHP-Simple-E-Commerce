import {
	type CollectionCreateRequest,
	type CollectionUpdateRequest,
	createCollection,
	deleteCollection,
	fetchCollectionById,
	fetchCollections,
	updateCollection,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCollections(params?: { franchise?: string }) {
	return useQuery({
		queryKey: ["collections", params],
		queryFn: () => fetchCollections(params),
	});
}

export function useCollection(id: string) {
	return useQuery({
		queryKey: ["collection", id],
		queryFn: () => fetchCollectionById(id),
		enabled: !!id,
	});
}

export function useCreateCollection() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CollectionCreateRequest) => createCollection(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["collections"] });
		},
	});
}

export function useUpdateCollection() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: CollectionUpdateRequest }) =>
			updateCollection(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: ["collections"] });
			queryClient.invalidateQueries({ queryKey: ["collection", id] });
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}

export function useDeleteCollection() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCollection(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["collections"] });
			queryClient.invalidateQueries({ queryKey: ["collectables"] });
		},
	});
}
