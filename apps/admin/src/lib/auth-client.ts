import { createAuthClient } from "better-auth/react";
import { organizationClient } from "better-auth/client/plugins";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Better Auth client for Institution Admin web application.
 * Configured with organization plugin for tenant membership and invitation flows.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [organizationClient()],
});

export const { signIn, signOut, signUp, useSession, getSession } = authClient;
