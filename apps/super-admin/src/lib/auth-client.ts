import { createAuthClient } from "better-auth/react";
import { adminClient, organizationClient } from "better-auth/client/plugins";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Better Auth client for Super Admin web application.
 * Configured with admin and organization plugins matching backend auth plugins.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [adminClient(), organizationClient()],
});

export const { signIn, signOut, signUp, useSession, getSession } = authClient;
