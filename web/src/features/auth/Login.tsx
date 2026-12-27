import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api/auth.api";
import { useAuthStore } from "@/lib/auth/auth-store";
import { DispatchMark } from "@/app-shell/DispatchMark";
import type { ApiError } from "@/lib/api/client";

const loginSchema = z.object({
  username: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

/**
 * The left panel is the thesis: an illustrative load board showing the app's
 * signature — status rails down a list of consignments — so the product's one
 * idea is on screen before anyone signs in. It's decorative, not live data.
 */
const BOARD_ROWS = [
  { code: "IN-2841", route: "Pune → Nashik", state: "In transit", rail: "bg-status-in-transit" },
  { code: "IN-2839", route: "Warehouse 3 → Aurangabad", state: "Delivered", rail: "bg-status-delivered" },
  { code: "SO-1180", route: "Supplier restock", state: "Pending", rail: "bg-status-pending" },
  { code: "IN-2836", route: "Mumbai → Thane", state: "Delivered", rail: "bg-status-delivered" },
  { code: "W2W-412", route: "Warehouse 1 → Warehouse 4", state: "In transit", rail: "bg-status-in-transit" },
];

// Single login page, no manual role dropdown (the old ims_frontend made
// the user pick a role and then validated it against the server) —
// the server-returned role in the login response is already
// authoritative, so we just redirect based on it.
export function Login() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setSubmitting(true);
    try {
      const response = await authApi.login(values);
      setSession({
        token: response.token,
        role: response.role,
        userId: response.id,
        email: response.username,
      });
      navigate(`/${response.role}`, { replace: true });
    } catch (error) {
      toast.error((error as ApiError).message ?? "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      {/* --- Load board panel ------------------------------------------- */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex xl:p-14">
        <div className="flex items-center gap-2.5">
          <DispatchMark className="size-7 text-sidebar-accent-foreground" />
          <span className="font-heading text-lg font-semibold tracking-[-0.01em] text-sidebar-accent-foreground">
            Dispatch
          </span>
        </div>

        <div className="max-w-md">
          <p className="eyebrow text-sidebar-foreground/55">Supply chain operations</p>
          <h1 className="font-heading mt-4 text-[2.75rem] leading-[1.05] font-semibold tracking-[-0.03em] text-sidebar-accent-foreground xl:text-[3.25rem]">
            Know where every consignment is.
          </h1>
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-sidebar-foreground/70">
            One console for warehouses, suppliers, drivers and customers —
            from the first purchase order to the doorstep.
          </p>
        </div>

        <div>
          <p className="eyebrow mb-3 text-sidebar-foreground/45">Live board</p>
          <ul className="space-y-px overflow-hidden rounded-md border border-sidebar-border/70">
            {BOARD_ROWS.map((row) => (
              <li
                key={row.code}
                className="rail flex items-center gap-3 bg-sidebar-accent/40 py-2.5 pr-3 pl-4"
              >
                <span aria-hidden className={`rail-edge ${row.rail}`} />
                <span className="code w-[4.5rem] shrink-0 text-sidebar-accent-foreground">
                  {row.code}
                </span>
                <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-sidebar-foreground/70">
                  {row.route}
                </span>
                <span className="eyebrow shrink-0 text-[0.625rem] text-sidebar-foreground/55">
                  {row.state}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* --- Sign in ----------------------------------------------------- */}
      <main className="flex items-center justify-center bg-background px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-9 flex items-center gap-2.5 lg:hidden">
            <DispatchMark className="size-7 text-foreground" />
            <span className="font-heading text-lg font-semibold tracking-[-0.01em]">Dispatch</span>
          </div>

          <p className="eyebrow">Sign in</p>
          <h2 className="mt-2.5 text-3xl leading-none font-semibold">Welcome back</h2>
          <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
            Use the account your operations team set up for you. Your role
            decides which console you land on.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="username">Email</Label>
              <Input
                id="username"
                type="email"
                autoComplete="username"
                placeholder="you@company.com"
                aria-invalid={!!errors.username}
                {...register("username")}
              />
              {errors.username ? (
                <p className="text-xs text-destructive">{errors.username.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              {errors.password ? (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              ) : null}
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-[0.8125rem] text-muted-foreground">
            New here?{" "}
            <Link to="/register" className="font-medium text-foreground underline underline-offset-4">
              Create a customer or supplier account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
