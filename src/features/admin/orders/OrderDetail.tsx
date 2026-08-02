import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { RecordView } from "@/components/patterns/record-view/record-view";
import { StatusBadge } from "@/components/patterns/status-badge";
import { orderConfig, getOrderApi, type OrderType } from "@/features/admin/orders/order-config";
import { queryKeys } from "@/lib/query/keys";

const QUERY_KEY_BY_TYPE = {
  order: queryKeys.order,
  "return-order": queryKeys.returnOrder,
  "supply-order": queryKeys.supplyOrder,
  "return-supply-order": queryKeys.rso,
  "w2w-order": queryKeys.w2wOrder,
} as const;

export function OrderDetail() {
  const { type, id } = useParams<{ type: OrderType; id: string }>();
  const config = orderConfig[type ?? "order"];
  const api = getOrderApi(config.type as OrderType);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEY_BY_TYPE[config.type as OrderType].detail(id ?? ""),
    queryFn: () => api.get(id!),
  });

  return (
    <div>
      <PageHeader
        eyebrow={<>Admin · {config.label.replace(/s$/, "")} · <span className="code">{id}</span></>}
        title={config.label.replace(/s$/, "")}
      />
      <RecordView
        title={id}
        description={data ? <StatusBadge status={String(data.status)} /> : config.label.replace(/s$/, "")}
        data={data}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        excludeKeys={["id", "status"]}
      />
    </div>
  );
}
