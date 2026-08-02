import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { RecordView } from "@/components/patterns/record-view/record-view";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { queryKeys } from "@/lib/query/keys";

export function WarehouseDetail() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.warehouse.detail(id ?? ""),
    queryFn: () => warehouseApi.get(id!),
  });

  return (
    <div>
      <PageHeader eyebrow={<>Admin · Warehouse · <span className="code">{id}</span></>} title="Warehouse" />
      <RecordView
        title={data?.name ?? id}
        description="Warehouse"
        data={data}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        excludeKeys={["id"]}
      />
    </div>
  );
}
