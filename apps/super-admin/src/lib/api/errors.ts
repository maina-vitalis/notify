import type { BackendErrorPayload } from "./types";

export class ApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly data: unknown;
  readonly url: string;
  readonly method?: string;

  constructor(params: {
    message: string;
    status: number;
    statusText: string;
    url: string;
    method?: string;
    data?: unknown;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.statusText = params.statusText;
    this.url = params.url;
    this.method = params.method;
    this.data = params.data;

    // Restore prototype chain for instanceof checks
    Object.setPrototypeOf(this, new.target.prototype);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isBadRequest(): boolean {
    return this.status === 400;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  static async fromResponse(
    response: Response,
    url: string,
    method?: string,
  ): Promise<ApiError> {
    let rawData: unknown = null;
    let message =
      response.statusText || `Request failed with status ${response.status}`;

    try {
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        rawData = await response.json();
      } else {
        rawData = await response.text();
      }
    } catch {
      // Content could not be parsed, fallback to status text
    }

    if (rawData && typeof rawData === "object") {
      const payload = rawData as BackendErrorPayload;
      if (Array.isArray(payload.message)) {
        message = payload.message.join(", ");
      } else if (
        typeof payload.message === "string" &&
        payload.message.trim().length > 0
      ) {
        message = payload.message;
      } else if (
        typeof payload.error === "string" &&
        payload.error.trim().length > 0
      ) {
        message = payload.error;
      } else if (
        "error" in payload &&
        payload.error &&
        typeof payload.error === "object" &&
        "message" in (payload.error as Record<string, unknown>)
      ) {
        message = String((payload.error as Record<string, unknown>).message);
      }
    } else if (typeof rawData === "string" && rawData.trim().length > 0) {
      message = rawData;
    }

    return new ApiError({
      message,
      status: response.status,
      statusText: response.statusText,
      url,
      method,
      data: rawData,
    });
  }

  static fromNetworkError(
    error: unknown,
    url: string,
    method?: string,
  ): ApiError {
    const message =
      error instanceof Error ? error.message : "Network request failed";
    return new ApiError({
      message,
      status: 0,
      statusText: "Network Error",
      url,
      method,
      data: error,
    });
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
