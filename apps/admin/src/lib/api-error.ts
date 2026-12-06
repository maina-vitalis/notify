import { isAxiosError } from "axios";

/** An API failure with the server's message and HTTP status (undefined when there was no response, e.g. offline). */
export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Turns anything thrown by an API call into an ApiError, preferring the server's own message. */
export function toApiError(error: unknown, fallback: string): ApiError {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    // Nest sends either a string or, for some validation errors, an array of strings
    if (typeof message === "string") return new ApiError(message, status);
    if (Array.isArray(message) && message.length > 0) {
      return new ApiError(String(message[0]), status);
    }

    // no response at all: network down, timeout, server unreachable
    if (!error.response) {
      return new ApiError("Can't reach the server. Check your connection.");
    }

    return new ApiError(fallback, status);
  }

  return new ApiError(error instanceof Error ? error.message : fallback);
}
