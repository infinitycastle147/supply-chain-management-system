import { z } from "zod";

const phone = z.string().regex(/^\d{10}$/, "Enter a valid 10-digit phone number");
const name = z.string().min(2, "Name must be at least 2 characters");
const email = z.string().email("Enter a valid email address");
const password = z.string().min(8, "Password must be at least 8 characters");
const pincode = z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode");

export const adminAddSchema = z.object({ name, email, password, phone });
export const adminUpdateSchema = z.object({ name, email, phone });

export const customerAddSchema = z.object({ name, email, password, phone, address: z.string().min(1, "Address is required"), pincode });
export const customerUpdateSchema = z.object({ name, email, phone, address: z.string().min(1, "Address is required"), pincode });

export const supplierAddSchema = customerAddSchema;
export const supplierUpdateSchema = customerUpdateSchema;

export const wmanagerAddSchema = z.object({ name, email, password, phone, warehouse_id: z.string().min(1, "Warehouse id is required") });
export const wmanagerUpdateSchema = z.object({ name, email, phone, warehouseId: z.string().min(1, "Warehouse id is required") });

export const deliverymanAddSchema = z.object({ name, email, password, phone, warehouseId: z.string().min(1, "Warehouse id is required") });
export const deliverymanUpdateSchema = z.object({
  name,
  email,
  phone,
  warehouseId: z.string().min(1, "Warehouse id is required"),
  status: z.enum(["available", "unavailable"], { error: "Select a status" }),
});
