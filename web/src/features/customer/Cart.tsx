import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/patterns/empty-state";
import { useCartStore, cartTotal } from "@/lib/cart/cart-store";
import { useAuthStore } from "@/lib/auth/auth-store";
import { customerApi } from "@/lib/api/customer.api";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { orderApi } from "@/lib/api/order.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";
import type { OrderAddRequest } from "@/lib/types/order";

const checkoutSchema = z.object({
  warehouseId: z.string().min(1, "Choose a warehouse"),
  paymentMethod: z.enum(["cod", "online"]),
  transactionId: z.string().optional(),
  deliveryAddress: z.string().min(1, "Delivery address is required"),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export function Cart() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const customerId = useAuthStore((state) => state.session?.userId ?? "");
  const { items, setQuantity, remove, clear } = useCartStore();
  const [confirming, setConfirming] = useState(false);

  const { data: customer } = useQuery({
    queryKey: queryKeys.customer.detail(customerId),
    queryFn: () => customerApi.get(customerId),
    enabled: Boolean(customerId),
  });
  const { data: warehouses } = useQuery({ queryKey: queryKeys.warehouse.list(), queryFn: warehouseApi.list });

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: "cod" },
  });

  useEffect(() => {
    if (customer?.address) reset((prev) => ({ ...prev, deliveryAddress: customer.address }));
  }, [customer, reset]);

  const paymentMethod = watch("paymentMethod");
  const total = cartTotal(items);

  const mutation = useMutation<unknown, ApiError, CheckoutValues>({
    mutationFn: (values) => {
      const payload: OrderAddRequest = {
        product_ids: items.map((i) => i.productId),
        quantities: items.map((i) => String(i.quantity)),
        warehouse_id: values.warehouseId,
        customer_id: customerId,
        payment_method: values.paymentMethod,
        transaction_id: values.paymentMethod === "online" ? (values.transactionId ?? "") : "",
        delivery_address: values.deliveryAddress,
      };
      return orderApi.create(payload);
    },
    onSuccess: (result) => {
      const created = Array.isArray(result) ? result.length : 0;
      if (created < items.length) {
        toast.error(`Only ${created} of ${items.length} items could be ordered — check stock and try again.`);
      } else {
        toast.success("Order placed");
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.order.list({ customerId }) });
      clear();
      navigate("/customer/orders");
    },
    onError: (error) => toast.error(error.message),
  });

  if (items.length === 0) {
    return (
      <div>
        <PageHeader eyebrow="Customer" title="Cart" />
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add products from the catalog to get started."
          actionLabel="Browse catalog"
          onAction={() => navigate("/customer")}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader eyebrow="Customer" title="Cart" description={`${items.length} item${items.length === 1 ? "" : "s"}`} />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.productId} size="sm" className="flex-row items-center justify-between gap-4">
              <div className="min-w-0 flex-1 px-(--card-spacing)">
                <p className="truncate font-medium">{item.name}</p>
                <p className="numeric text-sm text-muted-foreground">₹{item.price} each</p>
              </div>
              <div className="flex items-center gap-1.5 px-(--card-spacing)">
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setQuantity(item.productId, item.quantity - 1)}
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="numeric w-8 text-center text-sm">{item.quantity}</span>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setQuantity(item.productId, item.quantity + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => remove(item.productId)}
                  aria-label="Remove item"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="border-b pb-4">
            <CardTitle>Checkout</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex items-baseline justify-between">
              <span className="field-label text-muted-foreground">Total</span>
              <span className="numeric font-heading text-2xl font-semibold">₹{total.toFixed(2)}</span>
            </div>

            {!confirming ? (
              <Button className="w-full" onClick={() => setConfirming(true)}>
                Proceed to checkout
              </Button>
            ) : (
              <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
                <div className="space-y-2">
                  <Label>Deliver from warehouse</Label>
                  <Controller
                    control={control}
                    name="warehouseId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose a warehouse" />
                        </SelectTrigger>
                        <SelectContent>
                          {(warehouses ?? []).map((w) => (
                            <SelectItem key={w.id} value={w.id}>
                              {w.name} · {w.pincode}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.warehouseId ? (
                    <p className="text-sm text-destructive">{errors.warehouseId.message}</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label>Payment method</Label>
                  <Controller
                    control={control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cod">Cash on delivery</SelectItem>
                          <SelectItem value="online">Online payment</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {paymentMethod === "online" ? (
                  <div className="space-y-2">
                    <Label htmlFor="transactionId">Transaction id</Label>
                    <Input id="transactionId" {...register("transactionId")} />
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="deliveryAddress">Delivery address</Label>
                  <Textarea id="deliveryAddress" rows={3} {...register("deliveryAddress")} />
                  {errors.deliveryAddress ? (
                    <p className="text-sm text-destructive">{errors.deliveryAddress.message}</p>
                  ) : null}
                </div>

                <Button type="submit" className="w-full" disabled={mutation.isPending}>
                  {mutation.isPending ? "Placing order..." : "Place order"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
