import { useAuth } from "@/components/providers/auth-provider";
import {
	type ImpressionRequest,
	createImpression,
	deleteImpression,
	fetchImpressions,
	fetchMyImpression,
	fetchRecentImpressions,
	updateImpression,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useImpressions(collectableId: string) {
	return useQuery({
		queryKey: ["impressions", collectableId],
		queryFn: () => fetchImpressions(collectableId),
		enabled: !!collectableId,
	});
}

export function useRecentImpressions(limit = 3) {
	return useQuery({
		queryKey: ["impressions", "recent", limit],
		queryFn: () => fetchRecentImpressions(limit),
	});
}

export function useMyImpression(collectableId: string) {
	const { user } = useAuth();

	return useQuery({
		queryKey: ["impressions", collectableId, "mine", user?.id],
		queryFn: () => fetchMyImpression(collectableId),
		enabled: !!user && !!collectableId,
		retry: false,
	});
}

export function useCreateImpression(collectableId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ImpressionRequest) =>
			createImpression(collectableId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["impressions", collectableId],
			});
			queryClient.invalidateQueries({
				queryKey: ["impressions", collectableId, "mine"],
			});
			queryClient.invalidateQueries({
				queryKey: ["impressions", "recent"],
			});
		},
	});
}

export function useUpdateImpression(collectableId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ImpressionRequest }) =>
			updateImpression(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["impressions", collectableId],
			});
			queryClient.invalidateQueries({
				queryKey: ["impressions", collectableId, "mine"],
			});
			queryClient.invalidateQueries({
				queryKey: ["impressions", "recent"],
			});
		},
	});
}

export function useDeleteImpression(collectableId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => deleteImpression(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["impressions", collectableId],
			});
			queryClient.invalidateQueries({
				queryKey: ["impressions", collectableId, "mine"],
			});
			queryClient.invalidateQueries({
				queryKey: ["impressions", "recent"],
			});
		},
	});
}
