import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "@/app-shell/AppShell";
import { RequireRole } from "@/routes/guards";
import { Login } from "@/features/auth/Login";
import { Register } from "@/features/auth/Register";
import { NotFound } from "@/features/shared/NotFound";
import { Forbidden } from "@/features/shared/Forbidden";
import { AdminDashboard } from "@/features/admin/dashboard/AdminDashboard";
import { PeopleList } from "@/features/admin/people/PeopleList";
import { PersonForm } from "@/features/admin/people/PersonForm";
import { PersonDetail } from "@/features/admin/people/PersonDetail";
import { ProductList } from "@/features/admin/products/ProductList";
import { ProductForm } from "@/features/admin/products/ProductForm";
import { ProductDetail } from "@/features/admin/products/ProductDetail";
import { WarehouseList } from "@/features/admin/warehouses/WarehouseList";
import { WarehouseDetail } from "@/features/admin/warehouses/WarehouseDetail";
import { OrderList } from "@/features/admin/orders/OrderList";
import { OrderDetail } from "@/features/admin/orders/OrderDetail";
import { WManagerHome } from "@/features/wmanager/WManagerHome";
import { WManagerOrders } from "@/features/wmanager/WManagerOrders";
import { WManagerTransfers } from "@/features/wmanager/WManagerTransfers";
import { SupplierHome } from "@/features/supplier/SupplierHome";
import { SupplierOrders } from "@/features/supplier/SupplierOrders";
import { DeliverymanDashboard } from "@/features/deliveryman/DeliverymanDashboard";
import { DeliverymanPending } from "@/features/deliveryman/DeliverymanPending";
import { DeliverymanCompleted } from "@/features/deliveryman/DeliverymanCompleted";
import { DeliverymanReturns } from "@/features/deliveryman/DeliverymanReturns";
import { Catalog } from "@/features/customer/Catalog";
import { Cart } from "@/features/customer/Cart";
import { MyOrders } from "@/features/customer/MyOrders";
import { Returns } from "@/features/customer/Returns";
import { ProfilePage } from "@/features/shared/profile/ProfilePage";
import { Landing } from "@/features/marketing/Landing";
import { useAuthStore } from "@/lib/auth/auth-store";
import { isTokenExpired } from "@/lib/auth/token";

function RootRedirect() {
  const session = useAuthStore((state) => state.session);
  if (session && !isTokenExpired(session.token)) {
    return <Navigate to={`/${session.role}`} replace />;
  }
  return <Landing />;
}

export const router = createBrowserRouter([
  { path: "/", element: <RootRedirect /> },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/forbidden", element: <Forbidden /> },
  {
    path: "/admin",
    element: (
      <RequireRole roles={["admin"]}>
        <AppShell />
      </RequireRole>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "people", element: <Navigate to="/admin/people/admin" replace /> },
      { path: "people/:role", element: <PeopleList /> },
      { path: "people/:role/new", element: <PersonForm /> },
      { path: "people/:role/:id", element: <PersonDetail /> },
      { path: "people/:role/:id/edit", element: <PersonForm /> },
      { path: "products", element: <ProductList /> },
      { path: "products/new", element: <ProductForm /> },
      { path: "products/:id", element: <ProductDetail /> },
      { path: "products/:id/edit", element: <ProductForm /> },
      { path: "warehouses", element: <WarehouseList /> },
      { path: "warehouses/:id", element: <WarehouseDetail /> },
      { path: "orders", element: <Navigate to="/admin/orders/order" replace /> },
      { path: "orders/:type", element: <OrderList /> },
      { path: "orders/:type/:id", element: <OrderDetail /> },
    ],
  },
  {
    path: "/wmanager",
    element: (
      <RequireRole roles={["wmanager"]}>
        <AppShell />
      </RequireRole>
    ),
    children: [
      { index: true, element: <WManagerHome /> },
      { path: "transfers", element: <WManagerTransfers /> },
      { path: "pending", element: <WManagerOrders category="pending" /> },
      { path: "in-transit", element: <WManagerOrders category="in-transit" /> },
      { path: "completed", element: <WManagerOrders category="delivered" /> },
      { path: "cancelled", element: <WManagerOrders category="cancelled" /> },
      { path: "profile", element: <ProfilePage eyebrow="Warehouse Manager" roles={["wmanager"]} /> },
    ],
  },
  {
    path: "/supplier",
    element: (
      <RequireRole roles={["supplier"]}>
        <AppShell />
      </RequireRole>
    ),
    children: [
      { index: true, element: <SupplierHome /> },
      { path: "in-transit", element: <SupplierOrders category="in-transit" /> },
      { path: "completed", element: <SupplierOrders category="delivered" /> },
      { path: "cancelled", element: <SupplierOrders category="cancelled" /> },
      { path: "profile", element: <ProfilePage eyebrow="Supplier" roles={["supplier"]} /> },
    ],
  },
  {
    path: "/deliveryman",
    element: (
      <RequireRole roles={["deliveryman"]}>
        <AppShell />
      </RequireRole>
    ),
    children: [
      { index: true, element: <DeliverymanDashboard /> },
      { path: "pending", element: <DeliverymanPending /> },
      { path: "completed", element: <DeliverymanCompleted /> },
      { path: "returns", element: <DeliverymanReturns /> },
      { path: "profile", element: <ProfilePage eyebrow="Delivery Man" roles={["deliveryman"]} /> },
    ],
  },
  {
    path: "/customer",
    element: (
      <RequireRole roles={["customer"]}>
        <AppShell />
      </RequireRole>
    ),
    children: [
      { index: true, element: <Catalog /> },
      { path: "cart", element: <Cart /> },
      { path: "orders", element: <MyOrders /> },
      { path: "returns", element: <Returns /> },
      { path: "profile", element: <ProfilePage eyebrow="Customer" roles={["customer"]} /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
