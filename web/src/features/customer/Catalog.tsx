import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Archive, Box, Boxes, Layers, Minus, Package, Plus, Search, ShoppingCart } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/patterns/empty-state";
import { ErrorState } from "@/components/patterns/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { productApi } from "@/lib/api/product.api";
import { queryKeys } from "@/lib/query/keys";
import { useCartStore } from "@/lib/cart/cart-store";
import type { ApiError } from "@/lib/api/client";
import type { Product } from "@/lib/types/product";

// No product photography to source honestly, so each card gets a quiet,
// deterministic glyph instead of a flat text-only header — same product
// always gets the same tint/icon pair, picked from the app's existing
// categorical chart palette rather than inventing a new one. Class names are
// spelled out in full (not templated) so Tailwind's static scan picks them up.
const GLYPHS = [
  { Icon: Package, tint: "bg-chart-1/10", fg: "text-chart-1" },
  { Icon: Box, tint: "bg-chart-2/10", fg: "text-chart-2" },
  { Icon: Boxes, tint: "bg-chart-3/10", fg: "text-chart-3" },
  { Icon: Layers, tint: "bg-chart-4/10", fg: "text-chart-4" },
  { Icon: Archive, tint: "bg-chart-5/10", fg: "text-chart-5" },
];

function glyphFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return GLYPHS[hash % GLYPHS.length];
}

function ProductCard({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const add = useCartStore((state) => state.add);
  const { Icon, tint, fg } = glyphFor(product.id);

  function handleAdd() {
    add({ productId: product.id, name: product.name, price: Number(product.price) || 0 }, quantity);
  }

  return (
    <Card size="sm">
      <CardHeader className="flex items-center gap-3 border-b pb-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-md ${tint}`}>
          <Icon aria-hidden className={`size-5 ${fg}`} />
        </div>
        <CardTitle className="truncate">{product.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-3">
        <p className="numeric font-heading text-2xl font-semibold text-foreground">₹{product.price}</p>
        <p className="text-xs text-muted-foreground">
          Supplier <span className="code">{product.supplierId}</span>
        </p>
        <div className="flex items-center gap-2">
          {/* Same stepper as Cart's line items — one quantity control
              throughout the customer flow instead of a bare number input
              here and a stepper there. */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus className="size-3.5" />
            </Button>
            <span className="numeric w-6 text-center text-sm">{quantity}</span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              <Plus className="size-3.5" />
            </Button>
          </div>
          <Button size="sm" className="flex-1" onClick={handleAdd}>
            <ShoppingCart className="size-4" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function Catalog() {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, error, refetch } = useQuery<Product[], ApiError>({
    queryKey: queryKeys.product.list(),
    queryFn: productApi.list,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data ?? [];
    return (data ?? []).filter((p) => p.name.toLowerCase().includes(q));
  }, [data, search]);

  return (
    <div>
      <PageHeader eyebrow="Customer" title="Catalog" description="Browse products and add them to your cart." />

      <div className="relative mb-4 max-w-sm">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No products found" description="Try a different search." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
