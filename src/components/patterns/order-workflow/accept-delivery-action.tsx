import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ApiError } from "@/lib/api/client";

interface AcceptDeliveryActionProps {
  id: string;
  deliveryManId: string;
  assign: (deliveryManId: string, id: string) => Promise<unknown>;
  queryKey: QueryKey;
  /** Invalidated too — the delivery man's own record flips to "unavailable" server-side on accept. */
  deliverymanQueryKey: QueryKey;
  close: () => void;
  disabled?: boolean;
  disabledReason?: string;
}

// The "claim this job" button behind Delivery Man's Pending and Returns
// queues — same mutation shape as OrderStatusActions, but calling each
// order type's assign(deliveryManId, id) contract instead of setStatus.
export function AcceptDeliveryAction({
  id,
  deliveryManId,
  assign,
  queryKey,
  deliverymanQueryKey,
  close,
  disabled,
  disabledReason,
}: AcceptDeliveryActionProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation<unknown, ApiError, void>({
    mutationFn: () => assign(deliveryManId, id),
    onSuccess: (result) => {
      if (result == null) {
        toast.error("Couldn't accept — it may already be taken, or you're marked unavailable.");
        return;
      }
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: deliverymanQueryKey });
      toast.success("Accepted");
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Button
      disabled={disabled || mutation.isPending}
      title={disabled ? disabledReason : undefined}
      onClick={() => mutation.mutate()}
    >
      {mutation.isPending ? "Accepting..." : "Accept"}
    </Button>
  );
}
