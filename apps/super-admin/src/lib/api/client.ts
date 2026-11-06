import { ApiError } from "./errors";
import type {
  ApiClientConfig,
  HttpMethod,
  QueryParams,
  RequestOptions,
} from "./types";

const DEFAULT_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const DEFAULT_TIMEOUT_MS = 30000;

export class ApiClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders?:
    HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
  private readonly timeoutMs: number;
  private readonly onRequest?: (
    url: string,
    init: RequestInit,
  ) => void | Promise<void>;
  private readonly onResponse?: (
    response: Response,
    url: string,
  ) => void | Promise<void>;
  private readonly onError?: (
    error: unknown,
    url: string,
  ) => void | Promise<void>;

  constructor(config: ApiClientConfig = {}) {
    this.baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, "");
    this.defaultHeaders = config.defaultHeaders;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.onRequest = config.onRequest;
    this.onResponse = config.onResponse;
    this.onError = config.onError;
  }

  /**
   * Constructs the full URL including serialized query parameters.
   */
  private buildUrl(path: string, params?: QueryParams): string {
    const isAbsolute = /^https?:\/\//i.test(path);
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const urlString = isAbsolute ? path : `${this.baseUrl}${normalizedPath}`;
    const url = new URL(urlString);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) return;

        if (Array.isArray(value)) {
          value.forEach((v) => {
            if (v !== undefined && v !== null) {
              url.searchParams.append(key, String(v));
            }
          });
        } else {
          url.searchParams.set(key, String(value));
        }
      });
    }

    return url.toString();
  }

  /**
   * Resolves default headers (supports async header resolver functions).
   */
  private async resolveDefaultHeaders(): Promise<Record<string, string>> {
    if (!this.defaultHeaders) return {};

    const raw =
      typeof this.defaultHeaders === "function"
        ? await this.defaultHeaders()
        : this.defaultHeaders;

    if (raw instanceof Headers) {
      const result: Record<string, string> = {};
      raw.forEach((val, key) => {
        result[key] = val;
      });
      return result;
    }

    if (Array.isArray(raw)) {
      return Object.fromEntries(raw);
    }

    return { ...raw };
  }

  /**
   * Core request dispatcher.
   */
  async request<T>(
    method: HttpMethod,
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const {
      params,
      body,
      headers: customHeaders = {},
      timeoutMs = this.timeoutMs,
      signal: callerSignal,
      credentials = "include", // Default to include for cross-origin / same-origin session cookies
      responseType = "json",
      next,
      cache,
      ...restOptions
    } = options;

    const url = this.buildUrl(path, params);

    // Setup headers
    const resolvedDefaultHeaders = await this.resolveDefaultHeaders();
    const headers = new Headers(resolvedDefaultHeaders);

    // Set default Accept header if not already set
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    // Merge custom headers
    if (customHeaders instanceof Headers) {
      customHeaders.forEach((value, key) => headers.set(key, value));
    } else if (Array.isArray(customHeaders)) {
      customHeaders.forEach(([key, value]) => headers.set(key, value));
    } else {
      Object.entries(customHeaders).forEach(([key, value]) => {
        if (value !== undefined) headers.set(key, String(value));
      });
    }

    // Format body
    let serializedBody: BodyInit | null | undefined = undefined;

    if (body !== undefined && body !== null) {
      const isFormData =
        typeof FormData !== "undefined" && body instanceof FormData;
      const isURLSearchParams =
        typeof URLSearchParams !== "undefined" &&
        body instanceof URLSearchParams;
      const isBlob = typeof Blob !== "undefined" && body instanceof Blob;
      const isBuffer =
        typeof ArrayBuffer !== "undefined" &&
        (body instanceof ArrayBuffer || ArrayBuffer.isView(body));

      if (
        isFormData ||
        isURLSearchParams ||
        isBlob ||
        isBuffer ||
        typeof body === "string"
      ) {
        serializedBody = body as BodyInit;
      } else {
        // Plain object or array
        if (!headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        serializedBody = JSON.stringify(body);
      }
    }

    // Setup timeout and abort controller
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    let effectiveSignal = controller.signal;
    if (callerSignal) {
      if (callerSignal.aborted) {
        clearTimeout(timeoutId);
        controller.abort(callerSignal.reason);
      } else {
        callerSignal.addEventListener("abort", () => {
          clearTimeout(timeoutId);
          controller.abort(callerSignal.reason);
        });
      }
      effectiveSignal = controller.signal;
    }

    const init: RequestInit & {
      next?: { revalidate?: number | false; tags?: string[] };
    } = {
      ...restOptions,
      method,
      headers,
      body: serializedBody,
      credentials,
      signal: effectiveSignal,
      cache,

      ...(next ? { next } : {}),
    };

    try {
      if (this.onRequest) {
        await this.onRequest(url, init);
      }

      const response = await fetch(url, init);

      if (this.onResponse) {
        await this.onResponse(response, url);
      }

      if (!response.ok) {
        const apiError = await ApiError.fromResponse(response, url, method);
        if (this.onError) {
          await this.onError(apiError, url);
        }
        throw apiError;
      }

      if (response.status === 204) {
        return undefined as T;
      }

      switch (responseType) {
        case "text":
          return (await response.text()) as unknown as T;
        case "blob":
          return (await response.blob()) as unknown as T;
        case "arrayBuffer":
          return (await response.arrayBuffer()) as unknown as T;
        case "json":
        default: {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            return (await response.json()) as T;
          }
          const text = await response.text();
          return (text ? JSON.parse(text) : undefined) as T;
        }
      }
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof ApiError) {
        throw error;
      }

      const apiError = ApiError.fromNetworkError(error, url, method);
      if (this.onError) {
        await this.onError(apiError, url);
      }
      throw apiError;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  get<T>(path: string, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("GET", path, options);
  }

  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "body">,
  ): Promise<T> {
    return this.request<T>("POST", path, { ...options, body });
  }

  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "body">,
  ): Promise<T> {
    return this.request<T>("PUT", path, { ...options, body });
  }

  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "body">,
  ): Promise<T> {
    return this.request<T>("PATCH", path, { ...options, body });
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>("DELETE", path, options);
  }
}

/**
 * Default preconfigured ApiClient instance for the Super Admin application.
 */
export const apiClient = new ApiClient();

/**
 * Factory for creating custom ApiClient instances with bespoke configurations.
 */
export function createApiClient(config?: ApiClientConfig): ApiClient {
  return new ApiClient(config);
}
