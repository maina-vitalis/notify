export type HttpMethod =
  "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

export type QueryParamValue =
  string | number | boolean | null | undefined | (string | number | boolean)[];

export type QueryParams = Record<string, QueryParamValue>;

export interface RequestOptions extends Omit<RequestInit, "body" | "method"> {
  params?: QueryParams;
  body?: unknown;
  timeoutMs?: number;
  responseType?: "json" | "text" | "blob" | "arrayBuffer";
  /**
   * Next.js specific fetch caching configurations.
   */
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
}

export interface ApiClientConfig {
  baseUrl?: string;
  defaultHeaders?: HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
  timeoutMs?: number;
  onRequest?: (url: string, init: RequestInit) => void | Promise<void>;
  onResponse?: (response: Response, url: string) => void | Promise<void>;
  onError?: (error: unknown, url: string) => void | Promise<void>;
}

export interface BackendErrorPayload {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  errors?: Record<string, string[]>;
  [key: string]: unknown;
}
