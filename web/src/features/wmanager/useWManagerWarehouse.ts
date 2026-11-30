import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth/auth-store";
import { wmanagerApi } from "@/lib/api/wmanager.api";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { queryKeys } from "@/lib/query/keys";

// Every WManager screen is scoped to "the one warehouse I run" — this is
// the single place that resolves session.userId -> warehouse_id -> the
// WareHouse record, so Home and all 4 status pages share one fetch shape
// instead of each re-deriving it.
export function useWManagerWarehouse() {
  const userId = useAuthStore((state) => state.session?.userId ?? "");

  const { data: wmanager, isLoading: isLoadingManager } = useQuery({
    queryKey: queryKeys.wmanager.detail(userId),
    queryFn: () => wmanagerApi.get(userId),
    enabled: Boolean(userId),
  });

  const warehouseId = wmanager?.warehouse_id ?? "";

  const {
    data: warehouse,
    isLoading: isLoadingWarehouse,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.warehouse.detail(warehouseId),
    queryFn: () => warehouseApi.get(warehouseId),
    enabled: Boolean(warehouseId),
  });

  return {
    wmanager,
    warehouseId,
    warehouse,
    isLoading: isLoadingManager || isLoadingWarehouse,
    isError,
    error,
    refetch,
  };
}
