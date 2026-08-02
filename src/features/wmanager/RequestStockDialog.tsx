import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supplierApi } from "@/lib/api/supplier.api";
import { productApi } from "@/lib/api/product.api";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

const requestStockSchema = z.object({
  supplierId: z.string().min(1, "Choose a supplier"),
  productId: z.string().min(1, "Choose a product"),
  quantity: z.string().regex(/^[1-9]\d*$/, "Enter a quantity greater than 0"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  transactionId: z.string().min(1, "Transaction id is required"),
  pickupAddress: z.string().min(1, "Pickup address is required"),
});

type RequestStockValues = z.infer<typeof requestStockSchema>;

export function RequestStockDialog({ warehouseId }: { warehouseId: string }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: suppliers } = useQuery({ queryKey: queryKeys.supplier.list(), queryFn: supplierApi.list });
  const { data: products } = useQuery({ queryKey: queryKeys.product.list(), queryFn: productApi.list });

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<RequestStockValues>({
    resolver: zodResolver(requestStockSchema),
    defaultValues: { paymentMethod: "Bank Transfer" },
  });

  const selectedSupplierId = watch("supplierId");
  const supplierProducts = (products ?? []).filter((p) => p.supplierId === selectedSupplierId);

  const mutation = useMutation<unknown, ApiError, RequestStockValues>({
    mutationFn: (values) =>
      supplyOrderApi.create({
        product_id: values.productId,
        quantity: values.quantity,
        supplier_id: values.supplierId,
        warehouse_id: warehouseId,
        payment_method: values.paymentMethod,
        transaction_id: values.transactionId,
        pickup_address: values.pickupAddress,
        isdelivery_man_Available: false,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.supplyOrder.all });
      toast.success("Stock request sent to supplier");
      reset({ paymentMethod: "Bank Transfer" });
      setOpen(false);
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" />
          Request stock
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request stock from a supplier</DialogTitle>
          <DialogDescription>Creates a new supply order for this warehouse.</DialogDescription>
        </DialogHeader>

        <form
          id="request-stock-form"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label>Supplier</Label>
            <Controller
              control={control}
              name="supplierId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {(suppliers ?? []).map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} · <span className="code">{s.id}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.supplierId ? <p className="text-sm text-destructive">{errors.supplierId.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label>Product</Label>
            <Controller
              control={control}
              name="productId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={!selectedSupplierId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={selectedSupplierId ? "Choose a product" : "Choose a supplier first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {supplierProducts.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.productId ? <p className="text-sm text-destructive">{errors.productId.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" inputMode="numeric" {...register("quantity")} />
            {errors.quantity ? <p className="text-sm text-destructive">{errors.quantity.message}</p> : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Payment method</Label>
              <Input id="paymentMethod" {...register("paymentMethod")} />
              {errors.paymentMethod ? (
                <p className="text-sm text-destructive">{errors.paymentMethod.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction id</Label>
              <Input id="transactionId" {...register("transactionId")} />
              {errors.transactionId ? (
                <p className="text-sm text-destructive">{errors.transactionId.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pickupAddress">Pickup address</Label>
            <Input id="pickupAddress" {...register("pickupAddress")} />
            {errors.pickupAddress ? (
              <p className="text-sm text-destructive">{errors.pickupAddress.message}</p>
            ) : null}
          </div>
        </form>

        <DialogFooter>
          <Button type="submit" form="request-stock-form" disabled={mutation.isPending}>
            {mutation.isPending ? "Sending..." : "Send request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
