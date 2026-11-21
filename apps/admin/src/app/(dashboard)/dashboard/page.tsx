"use client";

import * as React from "react";
import {
  Users,
  GraduationCap,
  ShieldCheck,
  Globe,
  Search,
  RefreshCw,
  UserCheck,
  AlertCircle,
  Building2,
  Mail,
  ChevronDown,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import {
  useMembers,
  useUpdateMemberRole,
  useInstitutionDomains,
} from "@/features/members/hooks/use-members";
import type {
  InstitutionMember,
  InstitutionRole,
} from "@/features/members/types/members.types";

const ROLE_OPTIONS: { value: InstitutionRole; label: string }[] = [
  { value: "trainee", label: "Trainee" },
  { value: "trainer", label: "Trainer" },
  { value: "hod", label: "Head of Department (HOD)" },
  { value: "dean", label: "Dean" },
  { value: "deputy_principal", label: "Deputy Principal" },
  { value: "principal", label: "Principal" },
  { value: "admin", label: "Administrator" },
];

function getRoleBadgeVariant(role: InstitutionRole) {
  switch (role) {
    case "admin":
      return "default";
    case "principal":
    case "deputy_principal":
    case "dean":
      return "secondary";
    case "trainer":
    case "hod":
      return "outline";
    case "trainee":
    default:
      return "secondary";
  }
}

function getRoleColorClass(role: InstitutionRole): string {
  switch (role) {
    case "admin":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800";
    case "principal":
    case "deputy_principal":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
    case "dean":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "hod":
      return "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800";
    case "trainer":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    case "trainee":
    default:
      return "bg-slate-100 text-slate-800 dark:bg-slate-800/80 dark:text-slate-300 border-slate-200 dark:border-slate-700";
  }
}

export default function AdminDashboardPage() {
  const currentUser = useAdminAuthStore((s) => s.user);
  const currentInstitution = useAdminAuthStore((s) => s.institution);

  const institutionId = currentInstitution?.id;

  const {
    data: members = [],
    isLoading: isLoadingMembers,
    isError: isMembersError,
    refetch: refetchMembers,
    isFetching: isFetchingMembers,
  } = useMembers();

  const { data: domains = [], isLoading: isLoadingDomains } =
    useInstitutionDomains(institutionId);

  const updateRoleMutation = useUpdateMemberRole();

  // Search and filter state
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] =
    React.useState<string>("all");
  const [updatingMemberId, setUpdatingMemberId] = React.useState<string | null>(
    null,
  );
  const [notification, setNotification] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Compute counts
  const totalMembers = members.length;
  const traineeCount = members.filter((m) => m.role === "trainee").length;
  const staffCount = members.filter((m) => m.role !== "trainee").length;

  // Filter members
  const filteredMembers = React.useMemo(() => {
    return members.filter((m) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        m.user?.name?.toLowerCase().includes(query) ||
        m.user?.email?.toLowerCase().includes(query) ||
        m.role?.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      if (selectedRoleFilter === "all") return true;
      if (selectedRoleFilter === "trainees") return m.role === "trainee";
      if (selectedRoleFilter === "staff") return m.role !== "trainee";
      if (selectedRoleFilter === "admins") return m.role === "admin";

      return m.role === selectedRoleFilter;
    });
  }, [members, searchQuery, selectedRoleFilter]);

  const handleRoleChange = async (
    memberId: string,
    newRole: InstitutionRole,
  ) => {
    setUpdatingMemberId(memberId);
    setNotification(null);
    try {
      await updateRoleMutation.mutateAsync({ memberId, role: newRole });
      setNotification({
        type: "success",
        message: `Member role updated to ${newRole.replace("_", " ").toUpperCase()}`,
      });
      setTimeout(() => setNotification(null), 4000);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setNotification({
        type: "error",
        message:
          err?.response?.data?.message ||
          "Failed to update role. Please ensure you have administrative permissions.",
      });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setUpdatingMemberId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Institution Overview
            </h1>
            {currentInstitution?.code && (
              <Badge
                variant="outline"
                className="font-mono text-xs uppercase px-2 py-0.5"
              >
                {currentInstitution.code}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your institution&apos;s members, role delegations, and email
            domains for{" "}
            <span className="font-medium text-foreground">
              {currentInstitution?.name || "your institution"}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchMembers()}
            disabled={isFetchingMembers}
            className="gap-1.5"
          >
            <RefreshCw
              className={`size-3.5 ${isFetchingMembers ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Alert Notification */}
      {notification && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl text-sm transition-all ${
            notification.type === "success"
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800"
              : "bg-destructive/10 text-destructive border border-destructive/20"
          }`}
        >
          {notification.type === "success" ? (
            <UserCheck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="size-5 shrink-0 text-destructive" />
          )}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Members */}
        <Card className="shadow-xs hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Members
            </CardTitle>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Users className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingMembers ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-foreground">
                {totalMembers}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Registered active accounts
            </p>
          </CardContent>
        </Card>

        {/* Trainees */}
        <Card className="shadow-xs hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Trainees
            </CardTitle>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <GraduationCap className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingMembers ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-foreground">
                {traineeCount}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Self-registered students
            </p>
          </CardContent>
        </Card>

        {/* Staff & Faculty */}
        <Card className="shadow-xs hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Staff & Faculty
            </CardTitle>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingMembers ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-foreground">
                {staffCount}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Instructors & administrators
            </p>
          </CardContent>
        </Card>

        {/* Authorized Domains */}
        <Card className="shadow-xs hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Domains
            </CardTitle>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Globe className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingDomains ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-foreground">
                {domains.length}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Authorized email domain filters
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Authorized Domains Policy Banner */}
      <Card className="border border-border/80 bg-muted/20">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-primary" />
            <CardTitle className="text-base font-semibold">
              Self-Registration Domain Policy
            </CardTitle>
          </div>
          <CardDescription>
            Users with email addresses ending in these domains are automatically
            assigned to {currentInstitution?.name || "your institution"} as
            Trainees upon registration.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingDomains ? (
            <div className="flex gap-2">
              <Skeleton className="h-7 w-32 rounded-lg" />
              <Skeleton className="h-7 w-28 rounded-lg" />
            </div>
          ) : domains.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {domains.map((dom) => (
                <Badge
                  key={dom.id}
                  variant="outline"
                  className="px-3 py-1 text-xs font-mono font-medium bg-background gap-1.5 shadow-2xs"
                >
                  <Mail className="size-3 text-muted-foreground" />@{dom.domain}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              No domains configured yet. Contact the Super Administrator to
              associate your institutional email domain.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Members Management Table */}
      <Card className="border border-border shadow-2xs">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-semibold">
                Institution Members
              </CardTitle>
              <CardDescription>
                Review all registered members and promote staff to roles like
                Trainer, HOD, Dean, or Principal.
              </CardDescription>
            </div>

            {/* Role Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "all", label: "All" },
                { key: "trainees", label: "Trainees" },
                { key: "staff", label: "Staff & Faculty" },
                { key: "admins", label: "Admins" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedRoleFilter(tab.key)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    selectedRoleFilter === tab.key
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search members by name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoadingMembers ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b"
                >
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                  <Skeleton className="h-8 w-32" />
                </div>
              ))}
            </div>
          ) : isMembersError ? (
            <div className="flex flex-col items-center justify-center p-8 text-center space-y-3">
              <AlertCircle className="size-8 text-destructive" />
              <p className="text-sm font-medium text-destructive">
                Failed to load institution members
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchMembers()}
              >
                Retry
              </Button>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-2">
              <Users className="size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No members found
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                {searchQuery
                  ? `No members match "${searchQuery}". Try adjusting your search query or role filter.`
                  : "Members will appear here once trainees or staff sign in with their institutional email."}
              </p>
            </div>
          ) : (
            <div className="relative w-full overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs uppercase font-medium text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-6 py-3">
                      Member Name & Email
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Current Role
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Joined Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-right">
                      Promote / Change Role
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredMembers.map((m) => {
                    const isSelf = m.userId === currentUser?.id;
                    const isUpdating = updatingMemberId === m.id;

                    return (
                      <tr
                        key={m.id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        {/* Name & Email */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                              {m.user?.name
                                ? m.user.name.charAt(0).toUpperCase()
                                : m.user?.email?.charAt(0).toUpperCase() || "?"}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-foreground flex items-center gap-2">
                                {m.user?.name || "Unnamed Member"}
                                {isSelf && (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-1.5 py-0 h-4 border-primary/40 text-primary font-mono"
                                  >
                                    You
                                  </Badge>
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {m.user?.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getRoleColorClass(
                              m.role,
                            )}`}
                          >
                            {m.role.replace("_", " ")}
                          </span>
                        </td>

                        {/* Joined Date */}
                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {m.createdAt
                            ? new Date(m.createdAt).toLocaleDateString(
                                undefined,
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )
                            : "—"}
                        </td>

                        {/* Role Assignment Action */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              value={m.role}
                              disabled={isSelf || isUpdating}
                              onChange={(e) =>
                                handleRoleChange(
                                  m.id,
                                  e.target.value as InstitutionRole,
                                )
                              }
                              className={`h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground transition-all focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer ${
                                isSelf
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:border-foreground/40"
                              }`}
                              title={
                                isSelf
                                  ? "You cannot modify your own administrator role"
                                  : "Select a new role to promote or change member role"
                              }
                            >
                              {ROLE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>

                            {isUpdating && (
                              <RefreshCw className="size-3.5 animate-spin text-primary" />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
