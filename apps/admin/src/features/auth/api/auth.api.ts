import { authClient } from "@/lib/auth-client";
import type {
  AdminLoginCredentials,
  AcceptInviteValues,
  InvitationDetails,
} from "../types/auth.types";

export class AuthError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Formats Better Auth error codes and messages into clean, user-friendly copy.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatAuthErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";

  const message = error.message?.toLowerCase?.() || "";
  const code = error.code?.toUpperCase?.() || "";

  if (
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    code === "INVALID_PASSWORD" ||
    code === "USER_NOT_FOUND" ||
    message.includes("invalid email or password") ||
    message.includes("invalid credentials") ||
    message.includes("user not found")
  ) {
    return "Invalid email or password. Please verify and try again.";
  }

  if (
    code === "EMAIL_NOT_VERIFIED" ||
    message.includes("email not verified") ||
    message.includes("verify your email")
  ) {
    return "Please verify your email address before signing in.";
  }

  if (
    code === "TOO_MANY_REQUESTS" ||
    error.status === 429 ||
    message.includes("too many requests") ||
    message.includes("rate limit")
  ) {
    return "Too many failed attempts. Please wait a few minutes before trying again.";
  }

  if (
    code === "NETWORK_ERROR" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    message.includes("network request failed") ||
    message.includes("failed to fetch") ||
    message.includes("timeout") ||
    message.includes("network")
  ) {
    return "Unable to connect to the server. Please check your network connection and ensure the backend is running.";
  }

  if (
    code === "INVITATION_NOT_FOUND" ||
    code === "INVITATION_EXPIRED" ||
    message.includes("invitation not found") ||
    message.includes("expired")
  ) {
    return "This invitation is invalid or has expired. Please contact your administrator for a new invite.";
  }

  if (
    code === "USER_ALREADY_EXISTS" ||
    message.includes("already exists") ||
    message.includes("already registered")
  ) {
    return "An account with this email address already exists. Please sign in to accept the invitation.";
  }

  return error.message || "Authentication failed. Please try again.";
}

/**
 * Signs in an Institution Admin using Better Auth.
 */
export async function signInAdmin(credentials: AdminLoginCredentials) {
  const result = await authClient.signIn.email({
    email: credentials.email.trim(),
    password: credentials.password,
    rememberMe: credentials.rememberMe,
  });

  if (result.error) {
    const formattedMessage = formatAuthErrorMessage(result.error);
    throw new AuthError(
      formattedMessage,
      result.error.code,
      result.error.status,
    );
  }

  return result.data;
}

/**
 * Fetches invitation details by invitation ID / token from the Better Auth organization plugin.
 */
export async function getInvitationDetails(
  invitationId: string,
): Promise<InvitationDetails | null> {
  try {
    console.log("fetch details executed");
    const result = await authClient.organization.getInvitation({
      query: { id: invitationId },
    });

    if (result.error || !result.data) {
      return null;
    }

    return result.data as unknown as InvitationDetails;
  } catch {
    return null;
  }
}

/**
 * Accepts an invitation:
 * Creates the user's account if not already created, then registers the member into the institution organization.
 */
export async function acceptInvitation(
  values: AcceptInviteValues,
  email: string,
) {
  // 1. Attempt to sign up the new administrator
  const signUpResult = await authClient.signUp.email({
    email: email.trim(),
    password: values.password,
    name: values.name.trim(),
  });

  if (signUpResult.error) {
    const errorMsg = signUpResult.error.message?.toLowerCase?.() || "";
    const isExistingUser =
      signUpResult.error.code === "USER_ALREADY_EXISTS" ||
      errorMsg.includes("already exists") ||
      errorMsg.includes("already registered");

    if (isExistingUser) {
      // User already exists; attempt to sign in with provided password
      const signInResult = await authClient.signIn.email({
        email: email.trim(),
        password: values.password,
      });

      if (signInResult.error) {
        throw new AuthError(
          "An account with this email already exists. Please sign in with your existing password.",
          signInResult.error.code,
          signInResult.error.status,
        );
      }
    } else {
      throw new AuthError(
        formatAuthErrorMessage(signUpResult.error),
        signUpResult.error.code,
        signUpResult.error.status,
      );
    }
  }

  // 2. Accept the organization invitation
  const acceptResult = await authClient.organization.acceptInvitation({
    invitationId: values.token,
  });

  if (acceptResult.error) {
    throw new AuthError(
      formatAuthErrorMessage(acceptResult.error),
      acceptResult.error.code,
      acceptResult.error.status,
    );
  }

  return acceptResult.data;
}
