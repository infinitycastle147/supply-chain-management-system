import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authApi } from "@/lib/api/auth.api";
import { DispatchMark } from "@/app-shell/DispatchMark";
import type { ApiError } from "@/lib/api/client";
import type { SelfRegisterRole } from "@/lib/types/auth";

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
  phone: z.string().min(1, "Phone is required"),
  address: z.string().min(1, "Address is required"),
  pincode: z.string().min(1, "Pincode is required"),
});

type RegisterValues = z.infer<typeof registerSchema>;

// Customer and supplier are the only self-service roles — admin/wmanager/
// deliveryman accounts are provisioned by an admin via People, same split
// the backend's /auth/register enforces.
export function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState<SelfRegisterRole>("customer");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    setSubmitting(true);
    try {
      await authApi.register({ ...values, role });
      toast.success("Account created — sign in to continue");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error((error as ApiError).message ?? "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-5 py-12 sm:px-10">
      <div className="w-full max-w-sm">
        <div className="mb-9 flex items-center gap-2.5">
          <DispatchMark className="size-7 text-foreground" />
          <span className="font-heading text-lg font-semibold tracking-[-0.01em]">Dispatch</span>
        </div>

        <p className="eyebrow">Create account</p>
        <h2 className="mt-2.5 text-3xl leading-none font-semibold">Join Dispatch</h2>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
          Self-service sign-up is for customers and suppliers. Warehouse and delivery
          accounts are set up by your admin.
        </p>

        <Tabs value={role} onValueChange={(v) => setRole(v as SelfRegisterRole)} className="mt-6">
          <TabsList className="w-full">
            <TabsTrigger value="customer" className="flex-1">
              Customer
            </TabsTrigger>
            <TabsTrigger value="supplier" className="flex-1">
              Supplier
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password ? <p className="text-xs text-destructive">{errors.password.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
            {errors.phone ? <p className="text-xs text-destructive">{errors.phone.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">{role === "customer" ? "Delivery address" : "Pickup address"}</Label>
            <Input id="address" autoComplete="street-address" aria-invalid={!!errors.address} {...register("address")} />
            {errors.address ? <p className="text-xs text-destructive">{errors.address.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pincode">Pincode</Label>
            <Input id="pincode" autoComplete="postal-code" aria-invalid={!!errors.pincode} {...register("pincode")} />
            {errors.pincode ? <p className="text-xs text-destructive">{errors.pincode.message}</p> : null}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-[0.8125rem] text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
