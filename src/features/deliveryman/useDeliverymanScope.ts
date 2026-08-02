import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth/auth-store";
import { deliverymanApi } from "@/lib/api/deliveryman.api";
import { queryKeys } from "@/lib/query/keys";

// Every Delivery Man screen needs the same three things: my own id, my
// warehouse (jobs are scoped to the one warehouse I run pickups/dropoffs
// for), and my availability status (the backend refuses to assign a job to
// an "unavailable" delivery man).
export function useDeliverymanScope() {
  const deliveryManId = useAuthStore((state) => state.session?.userId ?? "");

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.deliveryman.detail(deliveryManId),
    queryFn: () => deliverymanApi.get(deliveryManId),
    enabled: Boolean(deliveryManId),
  });

  return {
    deliveryManId,
    warehouseId: data?.warehouseId ?? "",
    status: data?.status ?? "unavailable",
    isAvailable: data?.status === "available",
    isLoading,
    deliverymanQueryKey: queryKeys.deliveryman.detail(deliveryManId),
  };
}
