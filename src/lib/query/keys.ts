function resourceKeys(resource: string) {
  return {
    all: [resource] as const,
    lists: () => [resource, "list"] as const,
    list: (filters?: Record<string, unknown>) => [resource, "list", filters ?? {}] as const,
    details: () => [resource, "detail"] as const,
    detail: (id: string) => [resource, "detail", id] as const,
  };
}

export const queryKeys = {
  admin: resourceKeys("admin"),
  customer: resourceKeys("customer"),
  supplier: resourceKeys("supplier"),
  wmanager: resourceKeys("wmanager"),
  deliveryman: resourceKeys("deliveryman"),
  warehouse: resourceKeys("warehouse"),
  product: resourceKeys("product"),
  order: resourceKeys("order"),
  returnOrder: resourceKeys("return-order"),
  supplyOrder: resourceKeys("supply-order"),
  rso: resourceKeys("return-supply-order"),
  w2wOrder: resourceKeys("w2w-order"),
  analytics: resourceKeys("analytics"),
};
