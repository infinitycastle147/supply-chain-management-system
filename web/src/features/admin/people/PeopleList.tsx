import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/patterns/data-table/data-table";
import { peopleConfig, getPersonApi, type PeopleRole } from "@/features/admin/people/role-config";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

export function PeopleList() {
  const { role } = useParams<{ role: PeopleRole }>();
  const navigate = useNavigate();
  const config = peopleConfig[role ?? "admin"];

  const api = getPersonApi(config.role);
  const { data, isLoading, isError, error, refetch } = useQuery<Record<string, unknown>[], ApiError>({
    queryKey: queryKeys[config.role].list(),
    queryFn: api.list,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · People"
        title="People"
        description="Everyone with an account, across every role."
        actions={
          <Button onClick={() => navigate(`/admin/people/${config.role}/new`)}>
            <Plus className="size-4" />
            Add {config.label.replace(/s$/, "")}
          </Button>
        }
      />

      <Tabs value={config.role} onValueChange={(value) => navigate(`/admin/people/${value}`)} className="mb-4">
        <TabsList>
          {Object.values(peopleConfig).map((c) => (
            <TabsTrigger key={c.role} value={c.role}>
              {c.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <DataTable
        columns={config.columns}
        data={data ?? []}
        filterColumn="name"
        filterPlaceholder="Search by name..."
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        emptyTitle={`No ${config.label.toLowerCase()} yet`}
      />
    </div>
  );
}
