import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/patterns/data-table/data-table";
import { orderConfig, getOrderApi, type OrderType } from "@/features/admin/orders/order-config";
import { queryKeys } from "@/lib/query/keys";
import { statusRailBorder } from "@/lib/status-colors";
import type { ApiError } from "@/lib/api/client";

const QUERY_KEY_BY_TYPE = {
  order: queryKeys.order,
  "return-order": queryKeys.returnOrder,
  "supply-order": queryKeys.supplyOrder,
  "return-supply-order": queryKeys.rso,
  "w2w-order": queryKeys.w2wOrder,
} as const;

export function OrderList() {
  const { type } = useParams<{ type: OrderType }>();
  const navigate = useNavigate();
  const config = orderConfig[type ?? "order"];
  const api = getOrderApi(config.type as OrderType);

  const { data, isLoading, isError, error, refetch } = useQuery<Record<string, unknown>[], ApiError>({
    queryKey: QUERY_KEY_BY_TYPE[config.type as OrderType].list(),
    queryFn: api.list,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Orders"
        title="Orders"
        description="Every order type moving through the supply chain."
      />

      <Tabs value={config.type} onValueChange={(value) => navigate(`/admin/orders/${value}`)} className="mb-4">
        <TabsList>
          {Object.values(orderConfig).map((c) => (
            <TabsTrigger key={c.type} value={c.type}>
              {c.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <DataTable
        columns={config.columns}
        data={data ?? []}
        filterColumn="id"
        filterPlaceholder="Search by order id..."
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        emptyTitle={`No ${config.label.toLowerCase()} yet`}
        // The status rail: every order row carries its state on its left edge,
        // so the mix of work in the list is readable before reading a word.
        rowRail={(row) =>
          typeof row.status === "string" ? statusRailBorder(row.status) : undefined
        }
      />
    </div>
  );
}
