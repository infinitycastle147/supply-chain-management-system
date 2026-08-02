import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { Button } from "@/components/ui/button";
import { RecordView } from "@/components/patterns/record-view/record-view";
import { ConfirmDialog } from "@/components/patterns/confirm-dialog";
import { productApi } from "@/lib/api/product.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.product.detail(id ?? ""),
    queryFn: () => productApi.get(id!),
  });

  const removeMutation = useMutation<unknown, ApiError, void>({
    mutationFn: () => productApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.product.lists() });
      toast.success("Product deleted");
      navigate("/admin/products");
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <PageHeader eyebrow={<>Admin · Product · <span className="code">{id}</span></>} title="Product" />
      <RecordView
        title={data?.name ?? id}
        description="Product"
        data={data}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        excludeKeys={["id"]}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate(`/admin/products/${id}/edit`)}>
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="size-4" />
              Delete
            </Button>
          </>
        }
      />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this product?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => removeMutation.mutate()}
      />
    </div>
  );
}
