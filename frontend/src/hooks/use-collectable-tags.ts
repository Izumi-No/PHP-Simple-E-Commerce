import { fetchCollectableTags } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export function useCollectableTags(collectableId: string) {
	return useQuery({
		queryKey: ["collectable", collectableId, "tags"],
		queryFn: () => fetchCollectableTags(collectableId),
		enabled: !!collectableId,
	});
}
