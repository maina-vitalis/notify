"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { authClient } from "@/lib/auth-client";
import {
  provisionInstitutionSchema,
  type ProvisionInstitutionSchemaType,
} from "../schemas/provision-institution.schema";
import { provisionInstitution } from "../api/institutions.api";
import type { ProvisionInstitutionResponse } from "../types/institution.types";

interface ProvisionInstitutionFormProps {
  onSuccess?: (result: ProvisionInstitutionResponse) => void;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function generateAcronym(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1 && words[0]) {
    return words[0].slice(0, 4).toUpperCase();
  }
  return words
    .map((w) => w[0]?.toUpperCase() || "")
    .join("")
    .slice(0, 10);
}

export function ProvisionInstitutionForm({
  onSuccess,
}: ProvisionInstitutionFormProps) {
  const { data: session } = authClient.useSession();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [successResult, setSuccessResult] =
    React.useState<ProvisionInstitutionResponse | null>(null);
  const [submittedEmail, setSubmittedEmail] = React.useState<string>("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = React.useState(false);
  const [isCodeManuallyEdited, setIsCodeManuallyEdited] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProvisionInstitutionSchemaType>({
    resolver: zodResolver(provisionInstitutionSchema),
    defaultValues: {
      name: "",
      slug: "",
      code: "",
      adminEmail: "",
      domain: "",
    },
  });

  const institutionName = watch("name");

  // Auto-generate slug and code as the user types institution name unless manually edited
  React.useEffect(() => {
    if (!institutionName) return;

    if (!isSlugManuallyEdited) {
      setValue("slug", slugify(institutionName), { shouldValidate: true });
    }
    if (!isCodeManuallyEdited) {
      setValue("code", generateAcronym(institutionName), {
        shouldValidate: true,
      });
    }
  }, [institutionName, isSlugManuallyEdited, isCodeManuallyEdited, setValue]);

  const handleFormSubmit = async (values: ProvisionInstitutionSchemaType) => {
    setServerError(null);

    const inviterId = session?.user?.id;
    if (!inviterId) {
      setServerError(
        "Active Super Administrator session required to issue invitations. Please re-authenticate.",
      );
      return;
    }

    try {
      const response = await provisionInstitution({
        name: values.name,
        slug: values.slug,
        code: values.code,
        adminEmail: values.adminEmail,
        domain: values.adminEmail.split("@")[1],
      });

      setSubmittedEmail(values.adminEmail);
      setSuccessResult(response);
      onSuccess?.(response);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to provision institution.";
      setServerError(message);
    }
  };

  const handleResetForAnother = () => {
    setSuccessResult(null);
    setServerError(null);
    setIsSlugManuallyEdited(false);
    setIsCodeManuallyEdited(false);
    reset();
  };

  // Success Confirmation State
  if (successResult) {
    return (
      <Card className="border-border/80 shadow-sm max-w-2xl">
        <CardHeader className="space-y-2 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">
                Institution Successfully Provisioned
              </CardTitle>
              <CardDescription>
                Tenant organization created and administrative invitation
                dispatched.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          <div className="rounded-lg border border-border/70 bg-muted/30 p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status:</span>
              <Badge
                variant="outline"
                className="font-semibold text-emerald-600"
              >
                {successResult.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Institution ID:</span>
              <span className="font-mono text-xs text-foreground">
                {successResult.institutionId}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Organization ID:</span>
              <span className="font-mono text-xs text-foreground">
                {successResult.organizationId}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Admin Invitation:</span>
              <span className="font-medium text-foreground">
                {submittedEmail}
              </span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            The administrator has been sent a secure 7-day onboarding email with
            a verification token to activate this institution and set their
            initial password.
          </p>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-2 pt-2 border-t-0 bg-transparent">
          <Button
            variant="outline"
            onClick={handleResetForAnother}
            className="w-full sm:w-auto h-9 text-xs font-semibold gap-1.5"
          >
            <RefreshCw className="size-3.5" />
            <span>Provision Another Institution</span>
          </Button>

          <Button
            className="w-full sm:w-auto h-9 text-xs font-semibold"
            render={<Link href="/institutions" />}
            nativeButton={false}
          >
            Back to Institutions
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="border-border/80 shadow-sm max-w-2xl">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg font-bold">
            Provision New Institution
          </CardTitle>
        </div>
        <CardDescription>
          Create an isolated TVET institution tenant and invite the founding
          administrator.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <CardContent className="space-y-5">
          {serverError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                {serverError}
              </AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup>
            {/* Institution Full Name */}
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name" className="text-sm font-semibold">
                Institution Name
              </FieldLabel>
              <Input
                id="name"
                placeholder="e.g., Kabete National Polytechnic"
                disabled={isSubmitting}
                className="h-10"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldDescription>
                Full official registered name of the TVET college or
                polytechnic.
              </FieldDescription>
              <FieldError>{errors.name?.message}</FieldError>
            </Field>

            {/* URL Slug & Institution Code in a 2-column grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* URL Slug */}
              <Field data-invalid={!!errors.slug}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="slug" className="text-sm font-semibold">
                    URL Slug
                  </FieldLabel>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Sparkles className="size-3" /> Auto-suggested
                  </span>
                </div>
                <Input
                  id="slug"
                  placeholder="kabete-polytechnic"
                  disabled={isSubmitting}
                  className="h-10 font-mono text-xs"
                  aria-invalid={!!errors.slug}
                  {...register("slug", {
                    onChange: () => setIsSlugManuallyEdited(true),
                  })}
                />
                <FieldDescription>
                  Unique URL path identifier. Only lowercase letters, numbers,
                  and hyphens.
                </FieldDescription>
                <FieldError>{errors.slug?.message}</FieldError>
              </Field>

              {/* Institution Code */}
              <Field data-invalid={!!errors.code}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="code" className="text-sm font-semibold">
                    Institution Code
                  </FieldLabel>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Sparkles className="size-3" /> Auto-suggested
                  </span>
                </div>
                <Input
                  id="code"
                  placeholder="KNP"
                  disabled={isSubmitting}
                  className="h-10 uppercase font-mono text-xs tracking-wider"
                  aria-invalid={!!errors.code}
                  {...register("code", {
                    onChange: (e) => {
                      setIsCodeManuallyEdited(true);
                      e.target.value = e.target.value.toUpperCase();
                    },
                  })}
                />
                <FieldDescription>
                  Short acronym used for official memos, tracking, and student
                  IDs.
                </FieldDescription>
                <FieldError>{errors.code?.message}</FieldError>
              </Field>
            </div>

            {/* Admin Email */}
            <Field data-invalid={!!errors.adminEmail}>
              <FieldLabel
                htmlFor="adminEmail"
                className="text-sm font-semibold"
              >
                Principal / Lead Administrator Email
              </FieldLabel>
              <div className="relative">
                <Input
                  id="adminEmail"
                  type="email"
                  placeholder="principal@kabete.ac.ke"
                  disabled={isSubmitting}
                  className="h-10 pl-9"
                  aria-invalid={!!errors.adminEmail}
                  {...register("adminEmail")}
                />
                <Mail className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <FieldDescription>
                An onboarding invitation containing an activation token will be
                automatically emailed to this address.
              </FieldDescription>
              <FieldError>{errors.adminEmail?.message}</FieldError>
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="pt-2 border-t-0 bg-transparent flex flex-col sm:flex-row gap-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-10 font-semibold text-sm gap-2 px-6"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Provisioning Institution...</span>
              </>
            ) : (
              <>
                <Building2 className="h-4 w-4" />
                <span>Provision Institution</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            disabled={isSubmitting}
            nativeButton={false}
            className="w-full sm:w-auto h-10 text-sm"
            render={<Link href="/institutions" />}
          >
            Cancel
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
