import { cookies } from "next/headers";
import { ApiClient } from "./client";
import type { ApiClientConfig } from "./types";

/**
 * Creates an ApiClient configured for Next.js Server Components, Server Actions,
 * and Route Handlers by automatically forwarding the incoming HTTP cookies to the API.
 */
export async function getServerApiClient(
  customConfig: ApiClientConfig = {},
): Promise<ApiClient> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  return new ApiClient({
    ...customConfig,
    defaultHeaders: async () => {
      const customDefault =
        typeof customConfig.defaultHeaders === "function"
          ? await customConfig.defaultHeaders()
          : customConfig.defaultHeaders || {};

      const headers = new Headers(customDefault);
      if (cookieHeader) {
        headers.set("Cookie", cookieHeader);
      }
      return headers;
    },
  });
}
