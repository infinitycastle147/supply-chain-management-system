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
import { productApi } from "@/lib/api/product.api";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { w2wOrderApi } from "@/lib/api/w2w-order.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

const requestTransferSchema = z.object({
  sourceWarehouseId: z.string().min(1, "Choose a source warehouse"),
  productId: z.string().min(1, "Choose a product"),
  quantity: z.string().regex(/^[1-9]\d*$/, "Enter a quantity greater than 0"),
});

type RequestTransferValues = z.infer<typeof requestTransferSchema>;

// Mirrors RequestStockDialog's shape (warehouse -> supplier restock), but for
// a manager-initiated warehouse-to-warehouse pull instead: pick another
// warehouse that stocks the product, then how much to bring in.
export function RequestTransferDialog({ warehouseId }: { warehouseId: string }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: warehouses } = useQuery({ queryKey: queryKeys.warehouse.list(), queryFn: warehouseApi.list });
  const { data: products } = useQuery({ queryKey: queryKeys.product.list(), queryFn: productApi.list });

  const otherWarehouses = (warehouses ?? []).filter((w) => w.id !== warehouseId);

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<RequestTransferValues>({ resolver: zodResolver(requestTransferSchema) });

  const selectedSourceId = watch("sourceWarehouseId");
  const sourceWarehouse = otherWarehouses.find((w) => w.id === selectedSourceId);
  const sourceProductIds = new Set(sourceWarehouse?.product_ids ?? []);
  const sourceProducts = (products ?? []).filter((p) => sourceProductIds.has(p.id));

  const mutation = useMutation<unknown, ApiError, RequestTransferValues>({
    mutationFn: (values) =>
      w2wOrderApi.create({
        product_id: values.productId,
        quantity: values.quantity,
        s_warehouse_id: values.sourceWarehouseId,
        r_warehouse_id: warehouseId,
        orderId: "",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.w2wOrder.all });
      toast.success("Transfer request sent");
      reset();
      setOpen(false);
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" />
          Request transfer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request a transfer from another warehouse</DialogTitle>
          <DialogDescription>Pulls stock into this warehouse from one that already has it.</DialogDescription>
        </DialogHeader>

        <form
          id="request-transfer-form"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label>Source warehouse</Label>
            <Controller
              control={control}
              name="sourceWarehouseId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    {otherWarehouses.map((w) => (
                      <SelectItem key={w.id} value={w.id}>
                        {w.name} · <span className="code">{w.id}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.sourceWarehouseId ? (
              <p className="text-sm text-destructive">{errors.sourceWarehouseId.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>Product</Label>
            <Controller
              control={control}
              name="productId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={!selectedSourceId}>
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={selectedSourceId ? "Choose a product" : "Choose a warehouse first"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {sourceProducts.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.productId ? <p className="text-sm text-destructive">{errors.productId.message}</p> : null}
            {selectedSourceId && sourceProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">That warehouse has no stocked products on record.</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" inputMode="numeric" {...register("quantity")} />
            {errors.quantity ? <p className="text-sm text-destructive">{errors.quantity.message}</p> : null}
          </div>
        </form>

        <DialogFooter>
          <Button type="submit" form="request-transfer-form" disabled={mutation.isPending}>
            {mutation.isPending ? "Sending..." : "Send request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
