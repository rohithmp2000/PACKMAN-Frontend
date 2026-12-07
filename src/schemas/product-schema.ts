import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(160, "Product name cannot exceed 160 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional()
    .default(""),
  price: z.coerce
    .number({ message: "Price must be a valid number" })
    .positive("Price must be greater than zero")
    .max(999999.99, "Price is too high"),
  categoryId: z.coerce
    .number({ message: "Please select a category" })
    .int()
    .positive("Please select a category"),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof productSchema>;
