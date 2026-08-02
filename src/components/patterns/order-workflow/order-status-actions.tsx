import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ApiError } from "@/lib/api/client";

interface StatusAction {
  label: string;
  /** The status string to set, e.g. "approved", "rejected", "cancel". */
  status: string;
  variant?: "default" | "outline";
  destructive?: boolean;
}

interface OrderStatusActionsProps {
  id: string;
  actions: StatusAction[];
  setStatus: (id: string, status: string) => Promise<unknown>;
  /** Query key(s) to invalidate on success — usually the resource's `.all`. */
  queryKey: QueryKey;
  close: () => void;
}

// The one status-transition button row behind Supplier's Approve/Reject and
// WManager's Cancel-request actions — a single mutation shape (setStatus,
// invalidate, toast, close the dialog) parametrized by which buttons and
// which target status each screen needs.
export function OrderStatusActions({ id, actions, setStatus, queryKey, close }: OrderStatusActionsProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation<unknown, ApiError, string>({
    mutationFn: (status) => setStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success("Status updated");
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <>
      {actions.map((action) => (
        <Button
          key={action.status}
          variant={action.variant ?? "default"}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(action.status)}
          className={
            action.destructive
              ? "border-destructive/30 text-destructive hover:bg-destructive/10"
              : undefined
          }
        >
          {action.label}
        </Button>
      ))}
    </>
  );
}
