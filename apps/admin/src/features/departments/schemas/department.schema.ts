import { z } from "zod";

export const departmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Department name must be at least 2 characters.")
    .max(150, "Department name must be at most 150 characters."),
  code: z
    .string()
    .trim()
    .min(2, "Code must be at least 2 characters.")
    .max(20, "Code must be at most 20 characters.")
    .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, dashes or underscores."),
});

export type DepartmentSchemaType = z.infer<typeof departmentSchema>;
