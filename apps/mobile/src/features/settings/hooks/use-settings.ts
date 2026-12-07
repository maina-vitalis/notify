import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changePassword,
  fetchProfile,
  updateProfile,
} from "../api/settings.api";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import type { Profile } from "../types/settings.types";

const PROFILE_KEY = ["profile"] as const;

/** The live profile for the settings screen. */
export function useProfile() {
  return useQuery({ queryKey: PROFILE_KEY, queryFn: fetchProfile });
}

/** Saves profile changes into the cached profile and the auth store's user. */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUserName = useMobileAuthStore((s) => s.setUserName);

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (saved) => {
      queryClient.setQueryData<Profile>(PROFILE_KEY, (old) =>
        old
          ? {
              ...old,
              user: { ...old.user, name: saved.name },
              member:
                old.member && saved.notifyUrgentOnly !== undefined
                  ? { ...old.member, notifyUrgentOnly: saved.notifyUrgentOnly }
                  : old.member,
            }
          : old,
      );

      setUserName(saved.name);
    },
  });
}

/** Changes the password and swaps in the fresh token pair so this device stays signed in. */
export function useChangePassword() {
  const setTokens = useMobileAuthStore((s) => s.setTokens);

  return useMutation({
    mutationFn: changePassword,
    onSuccess: ({ accessToken, refreshToken }) =>
      setTokens(accessToken, refreshToken),
  });
}
