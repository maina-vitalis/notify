"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ListUsersParams } from "../types/user.types";
import { listUsers } from "../api/user.api";

/** A page of users; keeps showing the current page while the next one loads. */
export function useUsers(params: ListUsersParams) {
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: () => listUsers(params),
    placeholderData: keepPreviousData,
  });
}
