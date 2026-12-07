"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CheckCircle2, Loader2, Mail, Plus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useProvisionInstitution } from "../hooks/use-institutions";
import {
  provisionInstitutionSchema,
  type ProvisionInstitutionSchemaType,
} from "../schemas/provision-institution.schema";
import type { ProvisionInstitutionResponse } from "../types/institution.types";

const FORM_ID = "provision-institution-form";

const EMPTY_FORM: ProvisionInstitutionSchemaType = {
  name: "",
  slug: "",
  code: "",
  adminEmail: "",
  domain: "",
};

/** "Kabete National Polytechnic" → "kabete-national-polytechnic". */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "Kabete National Polytechnic" → "KNP"; a single word gives its first four letters. */
function acronym(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 4).toUpperCase();
  return words
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 10);
}

/** Small uppercase heading that splits the form into its two parts. */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {children}
    </p>
  );
}

interface ProvisionInstitutionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Side sheet for onboarding an institution: creates it as pending and emails
 * the first admin an invite. Slug, code and sign-up domain fill themselves in
 * until the user edits them.
 */
export function ProvisionInstitutionSheet({
  open,
  onOpenChange,
}: ProvisionInstitutionSheetProps) {
  const [result, setResult] =
    React.useState<ProvisionInstitutionResponse | null>(null);
  const provision = useProvisionInstitution();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, dirtyFields, isSubmitted },
  } = useForm<ProvisionInstitutionSchemaType>({
    resolver: zodResolver(provisionInstitutionSchema),
    defaultValues: EMPTY_FORM,
  });

  // Suggested values only overwrite a field the user hasn't typed in
  // (clearing it hands it back to the suggestion).
  const suggest = (
    field: "slug" | "code" | "domain",
    value: string,
  ) => {
    if (dirtyFields[field]) return;
    setValue(field, value, { shouldValidate: isSubmitted });
  };

  const startOver = () => {
    reset(EMPTY_FORM);
    provision.reset();
    setResult(null);
  };

  const handleOpenChange = (next: boolean) => {
    if (provision.isPending) return;
    onOpenChange(next);
    if (!next) startOver();
  };

  const onSubmit = (values: ProvisionInstitutionSchemaType) => {
    provision.mutate(values, { onSuccess: setResult });
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        {result ? (
          <>
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-6" />
              </div>
              <div className="space-y-1.5">
                <SheetTitle className="text-lg">Invite sent</SheetTitle>
                <SheetDescription>
                  <span className="font-medium text-foreground">
                    {result.institutionName}
                  </span>{" "}
                  stays pending until{" "}
                  <span className="font-medium text-foreground">
                    {result.adminEmail}
                  </span>{" "}
                  accepts the invite. The link expires in 7 days.
                </SheetDescription>
              </div>
            </div>
            <SheetFooter className="flex-row justify-end border-t border-border p-4">
              <Button variant="outline" onClick={startOver}>
                <Plus className="size-4" />
                Provision another
              </Button>
              <Button onClick={() => handleOpenChange(false)}>Done</Button>
            </SheetFooter>
          </>
        ) : (
          <>
            <SheetHeader className="border-b border-border p-6">
              <SheetTitle className="flex items-center gap-2 text-lg">
                <Building2 className="size-5 text-muted-foreground" />
                Provision institution
              </SheetTitle>
              <SheetDescription>
                The institution starts as pending and becomes active when its
                first admin accepts the emailed invite.
              </SheetDescription>
            </SheetHeader>

            <form
              id={FORM_ID}
              onSubmit={handleSubmit(onSubmit)}
              className="flex-1 space-y-6 overflow-y-auto p-6"
              noValidate
            >
              {provision.error ? (
                <Alert variant="destructive">
                  <AlertDescription>{provision.error.message}</AlertDescription>
                </Alert>
              ) : null}

              <FieldGroup>
                <SectionLabel>Institution</SectionLabel>

                <Field data-invalid={!!errors.name}>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input
                    id="name"
                    placeholder="Kabete National Polytechnic"
                    autoFocus
                    aria-invalid={!!errors.name}
                    {...register("name", {
                      onChange: (e) => {
                        const name: string = e.target.value;
                        suggest("slug", slugify(name));
                        suggest("code", acronym(name));
                      },
                    })}
                  />
                  <FieldError>{errors.name?.message}</FieldError>
                </Field>

                <div className="grid grid-cols-[7rem_1fr] gap-3">
                  <Field data-invalid={!!errors.code}>
                    <FieldLabel htmlFor="code">Code</FieldLabel>
                    <Input
                      id="code"
                      placeholder="KNP"
                      className="font-mono uppercase"
                      aria-invalid={!!errors.code}
                      {...register("code")}
                    />
                  </Field>
                  <Field data-invalid={!!errors.slug}>
                    <FieldLabel htmlFor="slug">Slug</FieldLabel>
                    <Input
                      id="slug"
                      placeholder="kabete-national-polytechnic"
                      className="font-mono"
                      aria-invalid={!!errors.slug}
                      {...register("slug")}
                    />
                  </Field>
                </div>
                {errors.code || errors.slug ? (
                  <FieldError>
                    {errors.code?.message ?? errors.slug?.message}
                  </FieldError>
                ) : (
                  <FieldDescription className="-mt-2">
                    Filled in from the name. Both must be unique.
                  </FieldDescription>
                )}
              </FieldGroup>

              <FieldGroup>
                <SectionLabel>First administrator</SectionLabel>

                <Field data-invalid={!!errors.adminEmail}>
                  <FieldLabel htmlFor="adminEmail">Email</FieldLabel>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="adminEmail"
                      type="email"
                      placeholder="principal@kabete.ac.ke"
                      className="pl-9"
                      aria-invalid={!!errors.adminEmail}
                      {...register("adminEmail", {
                        onChange: (e) => {
                          const email: string = e.target.value;
                          suggest("domain", email.split("@")[1] ?? "");
                        },
                      })}
                    />
                  </div>
                  <FieldDescription>
                    They&apos;ll get an invite to set a password and run the
                    institution&apos;s dashboard.
                  </FieldDescription>
                  <FieldError>{errors.adminEmail?.message}</FieldError>
                </Field>

                <Field data-invalid={!!errors.domain}>
                  <FieldLabel htmlFor="domain">Sign-up domain</FieldLabel>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      @
                    </span>
                    <Input
                      id="domain"
                      placeholder="kabete.ac.ke"
                      className="pl-7 font-mono"
                      aria-invalid={!!errors.domain}
                      {...register("domain")}
                    />
                  </div>
                  <FieldDescription>
                    Anyone who signs up on mobile with this email domain joins
                    this institution. Taken from the admin&apos;s email; change
                    it if staff and students use a different one.
                  </FieldDescription>
                  <FieldError>{errors.domain?.message}</FieldError>
                </Field>
              </FieldGroup>
            </form>

            <SheetFooter className="flex-row justify-end border-t border-border p-4">
              <Button
                variant="outline"
                disabled={provision.isPending}
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form={FORM_ID}
                disabled={provision.isPending}
              >
                {provision.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Mail className="size-4" />
                )}
                {provision.isPending ? "Sending invite..." : "Send invite"}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
