import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Calendar as CalendarIcon } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { productApi } from "@/lib/api/product.api";
import { queryKeys } from "@/lib/query/keys";
import { productSchema } from "@/features/admin/products/schemas";
import type { ApiError } from "@/lib/api/client";
import type { ProductAddRequest } from "@/lib/types/product";

export function ProductForm() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const { data: existing, isLoading: isLoadingExisting } = useQuery({
    queryKey: queryKeys.product.detail(id ?? ""),
    queryFn: () => productApi.get(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(productSchema) });

  useEffect(() => {
    if (isEdit && existing) reset(existing);
  }, [isEdit, existing, reset]);

  const mutation = useMutation<unknown, ApiError, ProductAddRequest>({
    mutationFn: (values) => (isEdit ? productApi.update(id!, values) : productApi.create(values)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.product.lists() });
      toast.success(isEdit ? "Product updated" : "Product created");
      navigate("/admin/products");
    },
    onError: (error) => toast.error(error.message),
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
      <PageHeader title={isEdit ? "Edit Product" : "Add Product"} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...register("name")} />
              {errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input id="price" {...register("price")} />
                {errors.price ? <p className="text-sm text-destructive">{errors.price.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiry_date">Expiry Date</Label>
                <div className="relative">
                  <Input
                    id="expiry_date"
                    type="date"
                    className="[&::-webkit-calendar-picker-indicator]:opacity-0"
                    {...register("expiry_date")}
                  />
                  <CalendarIcon
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                </div>
                {errors.expiry_date ? (
                  <p className="text-sm text-destructive">{errors.expiry_date.message}</p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="whole_sale_price">Wholesale Price</Label>
                <Input id="whole_sale_price" type="number" {...register("whole_sale_price")} />
                {errors.whole_sale_price ? (
                  <p className="text-sm text-destructive">{errors.whole_sale_price.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplierId">Supplier Id</Label>
                <Input id="supplierId" {...register("supplierId")} />
                {errors.supplierId ? (
                  <p className="text-sm text-destructive">{errors.supplierId.message}</p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tax">Tax %</Label>
                <Input id="tax" type="number" {...register("tax")} />
                {errors.tax ? <p className="text-sm text-destructive">{errors.tax.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="profit">Profit %</Label>
                <Input id="profit" type="number" {...register("profit")} />
                {errors.profit ? <p className="text-sm text-destructive">{errors.profit.message}</p> : null}
              </div>
            </div>

            <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting || mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
