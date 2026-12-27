import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Package,
  Warehouse,
  ClipboardList,
  Truck,
  ArrowLeftRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  User,
  ShoppingCart,
  Store,
} from "lucide-react";
import type { Role } from "@/lib/types/auth";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

export const NAV_CONFIG: Record<Role, NavItem[]> = {
  admin: [
    { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
    { label: "People", to: "/admin/people", icon: Users },
    { label: "Products", to: "/admin/products", icon: Package },
    { label: "Warehouses", to: "/admin/warehouses", icon: Warehouse },
    { label: "Orders", to: "/admin/orders", icon: ClipboardList },
  ],
  wmanager: [
    { label: "Home", to: "/wmanager", icon: LayoutDashboard },
    { label: "Transfers", to: "/wmanager/transfers", icon: ArrowLeftRight },
    { label: "Pending", to: "/wmanager/pending", icon: ClipboardList },
    { label: "In transit", to: "/wmanager/in-transit", icon: Truck },
    { label: "Completed", to: "/wmanager/completed", icon: CheckCircle2 },
    { label: "Cancelled", to: "/wmanager/cancelled", icon: XCircle },
    { label: "Profile", to: "/wmanager/profile", icon: User },
  ],
  supplier: [
    { label: "Home", to: "/supplier", icon: Store },
    { label: "In transit", to: "/supplier/in-transit", icon: Truck },
    { label: "Completed", to: "/supplier/completed", icon: CheckCircle2 },
    { label: "Cancelled", to: "/supplier/cancelled", icon: XCircle },
    { label: "Profile", to: "/supplier/profile", icon: User },
  ],
  deliveryman: [
    { label: "Dashboard", to: "/deliveryman", icon: LayoutDashboard },
    { label: "Pending", to: "/deliveryman/pending", icon: ClipboardList },
    { label: "Completed", to: "/deliveryman/completed", icon: CheckCircle2 },
    { label: "Returns", to: "/deliveryman/returns", icon: RotateCcw },
    { label: "Profile", to: "/deliveryman/profile", icon: User },
  ],
  customer: [
    { label: "Catalog", to: "/customer", icon: Store },
    { label: "Cart", to: "/customer/cart", icon: ShoppingCart },
    { label: "My orders", to: "/customer/orders", icon: ClipboardList },
    { label: "Returns", to: "/customer/returns", icon: RotateCcw },
    { label: "Profile", to: "/customer/profile", icon: User },
  ],
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  wmanager: "Warehouse Manager",
  supplier: "Supplier",
  deliveryman: "Delivery Man",
  customer: "Customer",
};
