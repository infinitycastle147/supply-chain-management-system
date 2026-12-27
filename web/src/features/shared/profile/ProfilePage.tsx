import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, X } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { RecordView } from "@/components/patterns/record-view/record-view";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChangePasswordForm } from "@/features/shared/profile/ChangePasswordForm";
import { peopleConfig, getPersonApi, type PeopleRole } from "@/features/admin/people/role-config";
import { PersonFormField } from "@/features/admin/people/PersonFormField";
import { useAuthStore } from "@/lib/auth/auth-store";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";
import type { Role } from "@/lib/types/auth";

// The one Profile screen WManager, Supplier and Delivery Man all route to —
// reuses the exact same peopleConfig (role -> api/fields/schema) that drives
// Admin's PersonForm, since "edit my own record" is the same shape as "edit
// someone else's record", just pre-scoped to the signed-in user's own id.
export function ProfilePage({ eyebrow, roles }: { eyebrow: string; roles?: Role[] }) {
  const session = useAuthStore((state) => state.session);
  const [editing, setEditing] = useState(false);

  const role = (session?.role ?? "customer") as keyof typeof peopleConfig;
  const config = peopleConfig[role];
  const api = getPersonApi(config.role);
  const userId = session?.userId ?? "";

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys[config.role].detail(userId),
    queryFn: () => api.get(userId),
    enabled: Boolean(userId),
  });

  if (!session || (roles && !roles.includes(session.role))) return null;

  return (
    <div>
      <PageHeader eyebrow={eyebrow} title="Profile" description="Your account details and password." />

      <div className="grid gap-4 lg:grid-cols-2">
        {editing && data ? (
          <ProfileEditForm role={role} userId={userId} data={data} onDone={() => setEditing(false)} />
        ) : (
          <RecordView
            title="Your details"
            description={config.label.replace(/s$/, "")}
            data={data}
            isLoading={isLoading}
            isError={isError}
            errorMessage={error?.message}
            onRetry={() => refetch()}
            excludeKeys={["id", "password"]}
            actions={
              <Button size="sm" variant="outline" onClick={() => setEditing(true)} disabled={!data}>
                <Pencil className="size-4" />
                Edit details
              </Button>
            }
          />
        )}

        <ChangePasswordForm email={session.email} />
      </div>
    </div>
  );
}

// Mounted only once `data` is already resolved (see the `editing && data`
// gate above), so useForm's defaultValues bake in the real record from this
// component's one and only mount — mounting the form earlier and updating it
// later via `reset()`/`setValue()` leaves Controller-backed fields (the
// Status select) silently blank, even though register-based Inputs update
// fine. See PersonForm for the identical pattern on the admin side.
function ProfileEditForm({
  role,
  userId,
  data,
  onDone,
}: {
  role: PeopleRole;
  userId: string;
  data: Record<string, unknown>;
  onDone: () => void;
}) {
  const setSession = useAuthStore((state) => state.setSession);
  const session = useAuthStore((state) => state.session);
  const queryClient = useQueryClient();
  const config = peopleConfig[role];
  const api = getPersonApi(config.role);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<any>({ resolver: zodResolver(config.updateSchema), defaultValues: data });

  const mutation = useMutation<unknown, ApiError, Record<string, unknown>>({
    mutationFn: (values) => api.update(userId, values),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys[config.role].detail(userId) });
      toast.success("Profile updated");
      onDone();
      const email = (updated as { email?: string })?.email;
      if (session && email) {
        setSession({ ...session, email });
      }
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    // Matches RecordView's own max-w-xl (see record-view.tsx) so toggling
    // Edit doesn't visibly narrow/widen this column.
    <Card className="w-full max-w-xl">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
          {config.updateFields.map((field) => (
            <PersonFormField key={field.name} field={field} register={register} control={control} errors={errors} />
          ))}
          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting || mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save changes"}
            </Button>
            <Button type="button" variant="outline" onClick={onDone}>
              <X className="size-4" />
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
