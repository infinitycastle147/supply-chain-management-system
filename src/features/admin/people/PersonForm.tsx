import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/patterns/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { peopleConfig, getPersonApi, type PeopleRole } from "@/features/admin/people/role-config";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

export function PersonForm() {
  const { role, id } = useParams<{ role: PeopleRole; id?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const config = peopleConfig[role ?? "admin"];
  const api = getPersonApi(config.role);
  const isEdit = Boolean(id);

  const { data: existing, isLoading: isLoadingExisting } = useQuery({
    queryKey: queryKeys[config.role].detail(id ?? ""),
    queryFn: () => api.get(id!),
    enabled: isEdit,
  });

  const fields = isEdit ? config.updateFields : config.addFields;
  const schema = isEdit ? config.updateSchema : config.addSchema;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<any>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (isEdit && existing) {
      reset(existing);
    }
  }, [isEdit, existing, reset]);

  const mutation = useMutation<unknown, ApiError, Record<string, unknown>>({
    mutationFn: (values) => (isEdit ? api.update(id!, values) : api.create(values)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys[config.role].lists() });
      toast.success(isEdit ? `${config.label.replace(/s$/, "")} updated` : `${config.label.replace(/s$/, "")} created`);
      navigate(`/admin/people/${config.role}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (isEdit && isLoadingExisting) {
    return (
      <div>
        <PageHeader title="Loading..." />
        <Skeleton className="h-96 w-full max-w-md" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={isEdit ? `Edit ${config.label.replace(/s$/, "")}` : `Add ${config.label.replace(/s$/, "")}`} />
      <Card className="max-w-md">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input id={field.name} type={field.type ?? "text"} {...register(field.name)} />
                {errors[field.name] ? (
                  <p className="text-sm text-destructive">{String(errors[field.name]?.message)}</p>
                ) : null}
              </div>
            ))}
            <Button type="submit" className="w-full" disabled={isSubmitting || mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
