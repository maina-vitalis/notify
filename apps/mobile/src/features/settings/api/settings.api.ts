import { mobileApiClient } from "@/lib/api-client";
import { Profile, UpdateProfileInput } from "../types/settings.types";
import { toApiError } from "@/lib/api-error";

/** The signed-in user's account, membership and preferences. */
export async function fetchProfile(): Promise<Profile> {
  try {
    const res = await mobileApiClient.get<Profile>("/auth/me");
    return res.data;
  } catch (error) {
    throw toApiError(error, "Unable to load your profile.");
  }
}

/** Updates the display name and/or the urgent-only preference. */
export async function updateProfile(
  input: UpdateProfileInput,
): Promise<{ name: string; notifyUrgentOnly?: boolean }> {
  try {
    const res = await mobileApiClient.patch("/users/me", input);
    return res.data;
  } catch (error) {
    throw toApiError(error, "Unable to save your changes.");
  }
}

/** Changes the password; the API signs out other devices and returns this device's new tokens. */
export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ accessToken: string; refreshToken: string }> {
  try {
    const res = await mobileApiClient.post("/auth/change-password", input);
    return res.data;
  } catch (error) {
    throw toApiError(error, "Unable to change your password.");
  }
}
