import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { Button } from "@/components/ui/button";
import { RecordView } from "@/components/patterns/record-view/record-view";
import { ConfirmDialog } from "@/components/patterns/confirm-dialog";
import { peopleConfig, getPersonApi, type PeopleRole } from "@/features/admin/people/role-config";
import { PersonOrderHistory } from "@/features/admin/people/PersonOrderHistory";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

export function PersonDetail() {
  const { role, id } = useParams<{ role: PeopleRole; id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const config = peopleConfig[role ?? "admin"];
  const api = getPersonApi(config.role);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys[config.role].detail(id ?? ""),
    queryFn: () => api.get(id!),
  });

  const removeMutation = useMutation<unknown, ApiError, void>({
    mutationFn: () => api.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys[config.role].lists() });
      toast.success(`${config.label.replace(/s$/, "")} deleted`);
      navigate(`/admin/people/${config.role}`);
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <PageHeader
        eyebrow={<>Admin · {config.label.replace(/s$/, "")} · <span className="code">{id}</span></>}
        title={config.label.replace(/s$/, "")}
      />
      <RecordView
        title={(data as { name?: string })?.name ?? id}
        description={config.label.replace(/s$/, "")}
        data={data}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        excludeKeys={["password", "id"]}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate(`/admin/people/${config.role}/${id}/edit`)}>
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

      {!isLoading && !isError && id ? (
        <PersonOrderHistory role={role ?? "admin"} id={id} data={data as Record<string, unknown> | undefined} />
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete this ${config.label.replace(/s$/, "").toLowerCase()}?`}
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => removeMutation.mutate()}
      />
    </div>
  );
}
