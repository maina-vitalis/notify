"use client";

import * as React from "react";
import { UserCheck, AlertCircle } from "lucide-react";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import {
  useInstitutionDomains,
  useMembers,
  useUpdateMemberRole,
} from "../hooks/use-members";
import type {
  InstitutionMember,
  InstitutionRole,
} from "../types/members.types";
import { MemberDepartmentsDialog } from "../components/member-departments-dialog";
import { OverviewHeader } from "../components/overview-header";
import { StatCards } from "../components/stat-cards";
import { DomainPolicyCard } from "../components/domain-policy-card";
import { MembersTable } from "../components/members-table";

// Stable fallback so the members table doesn't rebuild its rows every render
const NO_MEMBERS: InstitutionMember[] = [];

type Notification = {
  type: "success" | "error";
  message: string;
} | null;

export function OverviewScreen() {
  const currentUser = useAdminAuthStore((s) => s.user);
  const currentInstitution = useAdminAuthStore((s) => s.institution);

  const institutionId = currentInstitution?.id;

  const {
    data: members = NO_MEMBERS,
    isLoading: isLoadingMembers,
    isError: isMembersError,
    refetch: refetchMembers,
    isFetching: isFetchingMembers,
  } = useMembers();

  const { data: domains = [], isLoading: isLoadingDomains } =
    useInstitutionDomains(institutionId);

  const [updatingMemberId, setUpdatingMemberId] = React.useState<string | null>(
    null,
  );
  const [notification, setNotification] = React.useState<Notification>(null);
  const [departmentsMember, setDepartmentsMember] =
    React.useState<InstitutionMember | null>(null);

  const [pendingHodMemberId, setPendingHodMemberId] = React.useState<
    string | null
  >(null);

  // Compute counts
  const totalMembers = members.length;
  const traineeCount = members.filter((m) => m.role === "trainee").length;
  const staffCount = members.filter((m) => m.role !== "trainee").length;

  const { mutateAsync: updateMemberRole } = useUpdateMemberRole();

  const handleRoleChange = React.useCallback(
    async (memberId: string, newRole: InstitutionRole) => {
      setUpdatingMemberId(memberId);
      setNotification(null);
      try {
        await updateMemberRole({ memberId, role: newRole });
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
    },
    [updateMemberRole],
  );

  const requestRoleChange = React.useCallback(
    (memberId: string, newRole: InstitutionRole) => {
      const target = members.find((m) => m.id === memberId);

      if (newRole === "hod" && target && target.departments.length === 0) {
        setPendingHodMemberId(memberId);
        setDepartmentsMember(target);
        return;
      }

      handleRoleChange(memberId, newRole);
    },
    [members, handleRoleChange],
  );

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <OverviewHeader
        institutionName={currentInstitution?.name}
        institutionCode={currentInstitution?.code}
        onRefresh={() => refetchMembers()}
        isRefreshing={isFetchingMembers}
      />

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
      <StatCards
        totalMembers={totalMembers}
        traineeCount={traineeCount}
        staffCount={staffCount}
        activeDomains={domains.length}
        isLoadingMembers={isLoadingMembers}
        isLoadingDomains={isLoadingDomains}
      />

      {/* Authorized Domains Policy Banner */}
      <DomainPolicyCard
        domains={domains}
        institutionName={currentInstitution?.name}
        isLoading={isLoadingDomains}
      />

      {/* Members Management Table */}
      <MembersTable
        members={members}
        currentUserId={currentUser?.id}
        updatingMemberId={updatingMemberId}
        onRoleChange={requestRoleChange}
        onEditDepartments={setDepartmentsMember}
        isLoading={isLoadingMembers}
        isError={isMembersError}
        onRetry={() => refetchMembers()}
      />

      <MemberDepartmentsDialog
        member={departmentsMember}
        onOpenChange={(open) => {
          if (!open) {
            setDepartmentsMember(null);
            setPendingHodMemberId(null);
          }
        }}
        onSaved={(member) => {
          if (pendingHodMemberId === member.id) {
            handleRoleChange(member.id, "hod");
            return;
          }

          setNotification({
            type: "success",
            message: `Departments updated for ${member.user?.name || "member"}`,
          });
          setTimeout(() => setNotification(null), 4000);
        }}
      />
    </div>
  );
}
