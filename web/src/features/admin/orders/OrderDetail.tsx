import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { RecordView } from "@/components/patterns/record-view/record-view";
import { StatusBadge } from "@/components/patterns/status-badge";
import { OrderStatusActions } from "@/components/patterns/order-workflow/order-status-actions";
import { orderConfig, getOrderApi, type OrderType } from "@/features/admin/orders/order-config";
import { queryKeys } from "@/lib/query/keys";

// Terminal states no admin override should apply to — cancelling a
// delivered/already-cancelled/rejected/returned order isn't a status
// transition, it's a data-integrity bug waiting to happen.
const TERMINAL_STATUSES = new Set(["delivered", "cancel", "rejected", "returned"]);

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

  const status = data ? String(data.status) : "";
  const canOverrideCancel = Boolean(data) && !TERMINAL_STATUSES.has(status);

  return (
    <div>
      <PageHeader
        eyebrow={<>Admin · {config.label.replace(/s$/, "")} · <span className="code">{id}</span></>}
        title={config.label.replace(/s$/, "")}
      />
      <RecordView
        title={id}
        description={data ? <StatusBadge status={status} /> : config.label.replace(/s$/, "")}
        data={data}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        excludeKeys={["id", "status"]}
        actions={
          canOverrideCancel ? (
            <OrderStatusActions
              id={id!}
              actions={[{ label: "Force cancel", status: "cancel", variant: "outline", destructive: true }]}
              setStatus={api.setStatus}
              queryKey={QUERY_KEY_BY_TYPE[config.type as OrderType].all}
              close={() => refetch()}
            />
          ) : undefined
        }
      />
    </div>
  );
}
