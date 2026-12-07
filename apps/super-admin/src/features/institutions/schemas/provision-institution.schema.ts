import { z } from "zod";

export const provisionInstitutionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Institution name must be at least 2 characters")
    .max(120, "Institution name must not exceed 120 characters"),

  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(120, "Slug must not exceed 120 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain only lowercase letters, numbers, and hyphens (e.g., kabete-national-polytechnic)",
    ),

  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, "Institution code must be at least 2 characters")
    .max(20, "Institution code must not exceed 20 characters")
    .regex(
      /^[A-Z0-9_-]+$/,
      "Code must contain only uppercase letters, numbers, hyphens, and underscores (e.g., KNP)",
    ),

  adminEmail: z
    .email("Please provide a valid administrative email address")
    .toLowerCase()
    .trim(),

  domain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/,
      "Enter a domain like kabete.ac.ke, without the @",
    ),
});

export type ProvisionInstitutionSchemaType = z.infer<
  typeof provisionInstitutionSchema
>;
