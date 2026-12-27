import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/patterns/data-table/column-header";
import { adminApi } from "@/lib/api/admin.api";
import { customerApi } from "@/lib/api/customer.api";
import { supplierApi } from "@/lib/api/supplier.api";
import { wmanagerApi } from "@/lib/api/wmanager.api";
import { deliverymanApi } from "@/lib/api/deliveryman.api";
import type { Role } from "@/lib/types/auth";
import {
  adminAddSchema,
  adminUpdateSchema,
  customerAddSchema,
  customerUpdateSchema,
  deliverymanAddSchema,
  deliverymanUpdateSchema,
  supplierAddSchema,
  supplierUpdateSchema,
  wmanagerAddSchema,
  wmanagerUpdateSchema,
} from "@/features/admin/people/schemas";

export interface PersonFieldDef {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "tel";
  /** When present, renders a Select of these values instead of a free-text Input. */
  options?: { value: string; label: string }[];
}

const nameColumn = <T extends { id: string; name: string }>(role: Role): ColumnDef<T> => ({
  accessorKey: "name",
  header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
  cell: ({ row }) => (
    <Link to={`/admin/people/${role}/${row.original.id}`} className="font-medium hover:underline">
      {row.original.name}
    </Link>
  ),
});

const textColumn = <T,>(key: keyof T & string, title: string): ColumnDef<T> => ({
  accessorKey: key,
  header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
});

export const peopleConfig = {
  admin: {
    role: "admin" as Role,
    label: "Admins",
    api: adminApi,
    columns: [nameColumn("admin"), textColumn("email", "Email"), textColumn("phone", "Phone")],
    addFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "password", label: "Password", type: "password" },
      { name: "phone", label: "Phone", type: "tel" },
    ] as PersonFieldDef[],
    updateFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
    ] as PersonFieldDef[],
    addSchema: adminAddSchema,
    updateSchema: adminUpdateSchema,
  },
  customer: {
    role: "customer" as Role,
    label: "Customers",
    api: customerApi,
    columns: [
      nameColumn("customer"),
      textColumn("email", "Email"),
      textColumn("phone", "Phone"),
      textColumn("address", "Address"),
      textColumn("pincode", "Pincode"),
    ],
    addFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "password", label: "Password", type: "password" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "address", label: "Address" },
      { name: "pincode", label: "Pincode" },
    ] as PersonFieldDef[],
    updateFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "address", label: "Address" },
      { name: "pincode", label: "Pincode" },
    ] as PersonFieldDef[],
    addSchema: customerAddSchema,
    updateSchema: customerUpdateSchema,
  },
  supplier: {
    role: "supplier" as Role,
    label: "Suppliers",
    api: supplierApi,
    columns: [
      nameColumn("supplier"),
      textColumn("email", "Email"),
      textColumn("phone", "Phone"),
      textColumn("address", "Address"),
      textColumn("pincode", "Pincode"),
    ],
    addFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "password", label: "Password", type: "password" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "address", label: "Address" },
      { name: "pincode", label: "Pincode" },
    ] as PersonFieldDef[],
    updateFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "address", label: "Address" },
      { name: "pincode", label: "Pincode" },
    ] as PersonFieldDef[],
    addSchema: supplierAddSchema,
    updateSchema: supplierUpdateSchema,
  },
  wmanager: {
    role: "wmanager" as Role,
    label: "Warehouse Managers",
    api: wmanagerApi,
    columns: [nameColumn("wmanager"), textColumn("email", "Email"), textColumn("phone", "Phone"), textColumn("warehouse_id", "Warehouse")],
    addFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "password", label: "Password", type: "password" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "warehouse_id", label: "Warehouse Id" },
    ] as PersonFieldDef[],
    updateFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "warehouseId", label: "Warehouse Id" },
    ] as PersonFieldDef[],
    addSchema: wmanagerAddSchema,
    updateSchema: wmanagerUpdateSchema,
  },
  deliveryman: {
    role: "deliveryman" as Role,
    label: "Delivery Men",
    api: deliverymanApi,
    columns: [
      nameColumn("deliveryman"),
      textColumn("email", "Email"),
      textColumn("phone", "Phone"),
      textColumn("warehouseId", "Warehouse"),
      textColumn("status", "Status"),
    ],
    addFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "password", label: "Password", type: "password" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "warehouseId", label: "Warehouse Id" },
    ] as PersonFieldDef[],
    updateFields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "warehouseId", label: "Warehouse Id" },
      {
        name: "status",
        label: "Status",
        options: [
          { value: "available", label: "Available" },
          { value: "unavailable", label: "Unavailable" },
        ],
      },
    ] as PersonFieldDef[],
    addSchema: deliverymanAddSchema,
    updateSchema: deliverymanUpdateSchema,
  },
} satisfies Record<
  string,
  {
    role: Role;
    label: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    columns: ColumnDef<any>[];
    addFields: PersonFieldDef[];
    updateFields: PersonFieldDef[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addSchema: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    updateSchema: any;
  }
>;

export type PeopleRole = keyof typeof peopleConfig;

// The 5 roles' Output/Add/Update DTOs are genuinely different shapes
// (see lib/types/people.ts) — that's enforced at each api/*.api.ts call
// site. These generic list/form/detail pages operate on "whichever
// role is active at runtime", which TypeScript can only reason about
// as a loose shape; this one cast is the single place that's true,
// instead of scattering `as any` through the consuming components.
export interface PersonApi {
  list: () => Promise<Record<string, unknown>[]>;
  get: (id: string) => Promise<Record<string, unknown>>;
  create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  update: (id: string, data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  remove: (id: string) => Promise<void>;
}

export function getPersonApi(role: PeopleRole): PersonApi {
  return peopleConfig[role].api as unknown as PersonApi;
}
