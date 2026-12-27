import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/patterns/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { peopleConfig, getPersonApi, type PeopleRole, type PersonFieldDef } from "@/features/admin/people/role-config";
import { PersonFormField } from "@/features/admin/people/PersonFormField";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

export function PersonForm() {
  const { role, id } = useParams<{ role: PeopleRole; id?: string }>();
  const config = peopleConfig[role ?? "admin"];
  const api = getPersonApi(config.role);
  const isEdit = Boolean(id);

  const { data: existing, isLoading: isLoadingExisting } = useQuery({
    queryKey: queryKeys[config.role].detail(id ?? ""),
    queryFn: () => api.get(id!),
    enabled: isEdit,
  });

  if (isEdit && isLoadingExisting) {
    return (
      <div>
        <PageHeader title="Loading..." />
        <Skeleton className="h-96 w-full max-w-md" />
      </div>
    );
  }

  return <PersonFormCard isEdit={isEdit} existing={existing} />;
}

// A fresh component, mounted only once `existing` (in edit mode) is already
// resolved — so useForm's defaultValues bake in the real record from this
// component's one and only mount. Mounting the form earlier (e.g. gating
// just the JSX inside the same component as the data fetch) keeps the same
// useForm/Controller instances alive across the loading->loaded transition,
// and Controller (Select-backed fields) silently never reflects a defaultValues
// change or a later reset()/setValue() in that case — register-based Inputs
// do, Controller fields don't, which is what made the deliveryman Status
// select look permanently blank despite correct data in the query cache.
function PersonFormCard({
  isEdit,
  existing,
}: {
  isEdit: boolean;
  existing: Record<string, unknown> | undefined;
}) {
  const { role, id } = useParams<{ role: PeopleRole; id?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const config = peopleConfig[role ?? "admin"];
  const api = getPersonApi(config.role);

  const fields: PersonFieldDef[] = isEdit ? config.updateFields : config.addFields;
  const schema = isEdit ? config.updateSchema : config.addSchema;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues: existing ?? Object.fromEntries(fields.map((f) => [f.name, ""])),
  });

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

  return (
    <div>
      <PageHeader title={isEdit ? `Edit ${config.label.replace(/s$/, "")}` : `Add ${config.label.replace(/s$/, "")}`} />
      <Card className="max-w-md">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
            {fields.map((field) => (
              <PersonFormField key={field.name} field={field} register={register} control={control} errors={errors} />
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
