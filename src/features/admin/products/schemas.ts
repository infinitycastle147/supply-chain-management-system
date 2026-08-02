import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  expiry_date: z.string().min(1, "Expiry date is required"),
  price: z.string().min(1, "Price is required"),
  supplierId: z.string().min(1, "Supplier id is required"),
  tax: z.coerce.number().min(0, "Tax must be 0 or more"),
  whole_sale_price: z.coerce.number().min(0, "Wholesale price must be 0 or more"),
  profit: z.coerce.number().min(0, "Profit must be 0 or more"),
});
