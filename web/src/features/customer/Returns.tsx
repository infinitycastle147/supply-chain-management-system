import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { useAuthStore } from "@/lib/auth/auth-store";
import { customerApi } from "@/lib/api/customer.api";
import { returnOrderApi } from "@/lib/api/return-order.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

const returnSchema = z.object({
  orderId: z.string().min(1, "Choose an order"),
  returnReason: z.string().min(1, "Tell us why you're returning it"),
  pickupAddress: z.string().min(1, "Pickup address is required"),
});

type ReturnValues = z.infer<typeof returnSchema>;

function RequestReturnDialog({ customerId }: { customerId: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const open = searchParams.has("orderId") || searchParams.get("new") === "1";
  const queryClient = useQueryClient();

  const { data: orders } = useQuery({
    queryKey: queryKeys.order.list({ customerId }),
    queryFn: () => customerApi.orders(customerId),
    enabled: Boolean(customerId),
  });
  const { data: customer } = useQuery({
    queryKey: queryKeys.customer.detail(customerId),
    queryFn: () => customerApi.get(customerId),
    enabled: Boolean(customerId),
  });
  const deliveredOrders = (orders ?? []).filter((o) => o.status === "delivered");

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReturnValues>({ resolver: zodResolver(returnSchema) });

  useEffect(() => {
    if (open) {
      reset({
        orderId: searchParams.get("orderId") ?? "",
        pickupAddress: customer?.address ?? "",
        returnReason: "",
      });
    }
  }, [open, searchParams, customer, reset]);

  function close() {
    setSearchParams((params) => {
      params.delete("orderId");
      params.delete("new");
      return params;
    });
  }

  const mutation = useMutation<unknown, ApiError, ReturnValues>({
    mutationFn: (values) =>
      returnOrderApi.create({
        order_id: values.orderId,
        customer_id: customerId,
        return_reason: values.returnReason,
        pickup_address: values.pickupAddress,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.returnOrder.list({ customerId }) });
      toast.success("Return requested");
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request a return</DialogTitle>
          <DialogDescription>Only delivered orders are eligible.</DialogDescription>
        </DialogHeader>

        <form id="return-form" onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
          <div className="space-y-2">
            <Label>Order</Label>
            <Controller
              control={control}
              name="orderId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a delivered order" />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveredOrders.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        <span className="code">{o.id}</span> · {o.product_id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.orderId ? <p className="text-sm text-destructive">{errors.orderId.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="returnReason">Reason</Label>
            <Textarea id="returnReason" rows={3} {...register("returnReason")} />
            {errors.returnReason ? (
              <p className="text-sm text-destructive">{errors.returnReason.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pickupAddress">Pickup address</Label>
            <Textarea id="pickupAddress" rows={2} {...register("pickupAddress")} />
            {errors.pickupAddress ? (
              <p className="text-sm text-destructive">{errors.pickupAddress.message}</p>
            ) : null}
          </div>
        </form>

        <DialogFooter>
          <Button type="submit" form="return-form" disabled={mutation.isPending}>
            {mutation.isPending ? "Sending..." : "Request return"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function Returns() {
  const customerId = useAuthStore((state) => state.session?.userId ?? "");
  const [, setSearchParams] = useSearchParams();

  return (
    <div>
      <PageHeader
        eyebrow="Customer"
        title="Returns"
        description="Requests you've made to send an order back."
        actions={
          <Button size="sm" onClick={() => setSearchParams({ new: "1" })}>
            <Plus className="size-4" />
            Request a return
          </Button>
        }
      />

      <RequestReturnDialog customerId={customerId} />

      <StatusOrderPage
        hideHeader
        queryKey={queryKeys.returnOrder.list({ customerId })}
        queryFn={() => customerApi.returnOrders(customerId)}
        getId={(o) => o.id}
        cardLines={(o) => [
          { label: "Order", value: o.order_id },
          { label: "Product", value: o.product_id },
          { label: "Refund", value: `₹${o.refund_amount}` },
          { label: "Date", value: o.date_time },
        ]}
        emptyTitle="No returns yet"
      />
    </div>
  );
}
