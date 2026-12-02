"use client";

import { RefreshCw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { InstitutionRole } from "../types/members.types";
import { ROLE_OPTIONS } from "../lib/roles";

interface MemberRoleSelectProps {
  role: InstitutionRole;
  isSelf: boolean;
  isUpdating: boolean;
  onRoleChange: (role: InstitutionRole) => void;
}

export function MemberRoleSelect({
  role,
  isSelf,
  isUpdating,
  onRoleChange,
}: MemberRoleSelectProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      {isUpdating && (
        <RefreshCw className="size-3.5 animate-spin text-primary" />
      )}
      <Select
        items={ROLE_OPTIONS}
        value={role}
        disabled={isSelf || isUpdating}
        onValueChange={(value) => {
          if (value && value !== role) onRoleChange(value as InstitutionRole);
        }}
      >
        <SelectTrigger
          size="sm"
          className="w-52 text-xs"
          aria-label="Change member role"
          title={
            isSelf
              ? "You cannot modify your own administrator role"
              : "Select a new role to promote or change member role"
          }
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          {ROLE_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-xs"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
