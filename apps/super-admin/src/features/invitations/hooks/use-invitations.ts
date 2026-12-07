"use client";

import { useQuery } from "@tanstack/react-query";
import { listInvitations } from "../api/invitations.api";

/** All invitations for the console table. */
export function useInvitations() {
  return useQuery({
    queryKey: ["admin", "invitations"],
    queryFn: listInvitations,
  });
}
