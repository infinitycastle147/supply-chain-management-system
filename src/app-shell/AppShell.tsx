import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/auth/auth-store";
import { useCartStore } from "@/lib/cart/cart-store";
import { queryClient } from "@/lib/query/query-client";
import { NAV_CONFIG, ROLE_LABEL } from "@/app-shell/nav-config";
import { DispatchMark } from "@/app-shell/DispatchMark";
import { ThemeToggle } from "@/app-shell/ThemeToggle";
import { cn } from "@/lib/utils";

export function AppShell() {
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);
  const cartCount = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const navigate = useNavigate();

  if (!session) return null;

  const navItems = NAV_CONFIG[session.role];
  const initials = session.email.slice(0, 2).toUpperCase();

  function handleLogout() {
    clearSession();
    // A cart persisted across accounts on a shared browser would let one
    // customer's items leak into the next customer's checkout.
    useCartStore.getState().clear();
    queryClient.clear();
    navigate("/login");
  }

  return (
    <SidebarProvider>
      {/* Dock ink in both themes. The navigation is the one fixed landmark in
          the app, so it deliberately does not flip with the theme. */}
      <Sidebar className="border-r border-sidebar-border">
        <SidebarHeader className="border-b border-sidebar-border/60 p-0">
          <div className="flex items-center gap-2.5 px-4 py-4">
            <DispatchMark className="size-6 shrink-0 text-sidebar-foreground" />
            <div className="min-w-0">
              <p className="font-heading text-[0.9375rem] leading-none font-semibold tracking-[-0.01em] text-sidebar-accent-foreground">
                Dispatch
              </p>
              <p className="eyebrow mt-1 text-[0.625rem] text-sidebar-foreground/55">
                {ROLE_LABEL[session.role]}
              </p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-2 py-3">
          <SidebarGroup className="p-0">
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === `/${session.role}`}
                      className={({ isActive }) =>
                        cn(
                          "relative flex h-9 items-center gap-2.5 rounded-md px-3 text-[0.8125rem] transition-colors duration-150",
                          "[&_svg]:size-4 [&_svg]:shrink-0",
                          isActive
                            ? // The active item carries the same hi-vis rail the
                              // status system uses — "you are here" is treated as
                              // one more thing worth the eye's attention.
                              "bg-sidebar-accent font-medium text-sidebar-accent-foreground [&_svg]:text-sidebar-primary"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive ? (
                            <span
                              aria-hidden
                              className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-sidebar-primary"
                            />
                          ) : null}
                          <item.icon />
                          <span className="truncate">{item.label}</span>
                          {item.to === "/customer/cart" && cartCount > 0 ? (
                            <Badge className="ml-auto">{cartCount}</Badge>
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-1 border-t border-sidebar-border/60 p-3">
          <div className="flex items-center gap-2.5 px-1 py-1">
            <span className="font-heading flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent text-[0.6875rem] font-semibold text-sidebar-accent-foreground">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.8125rem] text-sidebar-accent-foreground">
                {session.email}
              </p>
              <p className="eyebrow mt-0.5 text-[0.625rem] text-sidebar-foreground/55">
                {ROLE_LABEL[session.role]}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={handleLogout}
          >
            <LogOut />
            Log out
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-background">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md lg:px-6">
          <SidebarTrigger className="text-muted-foreground" />
          <p className="eyebrow truncate">{ROLE_LABEL[session.role]} console</p>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="content-column px-5 py-7 lg:px-8 lg:py-9">
            <Outlet />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
